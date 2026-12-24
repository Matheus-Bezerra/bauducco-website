import sharp from "sharp";

const WHITE_THRESHOLD = 232;

function convexOutline(points) {
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const chain = (list) => {
    const hull = [];
    for (const point of list) {
      while (hull.length > 1 && cross(hull.at(-2), hull.at(-1), point) <= 0) hull.pop();
      hull.push(point);
    }
    return hull.slice(0, -1);
  };
  const sorted = points.toSorted((a, b) => a[0] - b[0] || a[1] - b[1]);
  return [...chain(sorted), ...chain(sorted.toReversed())];
}

async function fillConvex(solid, width, height) {
  const edges = [];
  for (let y = 0; y < height; y++) {
    const row = solid.subarray(y * width, (y + 1) * width);
    const first = row.indexOf(255);
    if (first >= 0) edges.push([first, y], [row.lastIndexOf(255) + 1, y]);
  }
  const outline = convexOutline(edges).map((point) => point.join(","));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%"/><polygon fill="#fff" points="${outline.join(" ")}"/></svg>`;
  return sharp(Buffer.from(svg)).removeAlpha().extractChannel(0).raw().toBuffer();
}

export async function cutout(file, region, { convex = false } = {}) {
  const source = sharp(file);
  const { data, info } = await (region ? source.extract(region) : source)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const total = width * height;
  const isWhite = (index) =>
    Math.min(data[index * 4], data[index * 4 + 1], data[index * 4 + 2]) >= WHITE_THRESHOLD;

  const background = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;
  const push = (index) => {
    if (background[index] || !isWhite(index)) return;
    background[index] = 1;
    queue[tail++] = index;
  };
  for (let x = 0; x < width; x++) {
    push(x);
    push((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    push(y * width);
    push(y * width + width - 1);
  }
  while (head < tail) {
    const index = queue[head++];
    const x = index % width;
    if (x > 0) push(index - 1);
    if (x < width - 1) push(index + 1);
    if (index >= width) push(index - width);
    if (index < total - width) push(index + width);
  }

  const solid = new Uint8Array(total);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const index = y * width + x;
      const inside =
        !background[index] &&
        !background[index - 1] &&
        !background[index + 1] &&
        !background[index - width] &&
        !background[index + width];
      solid[index] = inside ? 255 : 0;
    }
  }

  const shape = convex ? await fillConvex(solid, width, height) : Buffer.from(solid);
  const blurred = await sharp(shape, { raw: { width, height, channels: 1 } })
    .blur(0.9)
    .extractChannel(0)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const softAlpha = blurred.data;
  if (softAlpha.length !== total) throw new Error(`alpha com tamanho inesperado em ${file}`);

  const out = Buffer.alloc(total * 4);
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  for (let index = 0; index < total; index++) {
    const alpha = softAlpha[index] / 255;
    const base = index * 4;
    if (alpha > 0.02) {
      for (let channel = 0; channel < 3; channel++) {
        const value = (data[base + channel] - 255 * (1 - alpha)) / alpha;
        out[base + channel] = Math.max(0, Math.min(255, Math.round(value)));
      }
      if (softAlpha[index] > 8) {
        const x = index % width;
        const y = (index - x) / width;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
    out[base + 3] = softAlpha[index];
  }

  const bounds = { left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
  const image = await sharp(out, { raw: { width, height, channels: 4 } })
    .extract(bounds)
    .png()
    .toBuffer();
  return { image, bounds };
}
