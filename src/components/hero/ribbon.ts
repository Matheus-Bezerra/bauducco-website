export type RibbonPoint = { x: number; y: number; z: number };

export type RibbonPath = {
  length: number;
  at: (progress: number) => RibbonPoint;
};

type RibbonStroke = {
  path: RibbonPath;
  from: number;
  to: number;
  width: number;
  twist: (progress: number) => number;
};

const SLICE = 5;
const TANGENT_REACH = 4;
const OVERLAP = 2;
const SAMPLES_PER_SEGMENT = 24;
const MAX_PIXEL_RATIO = 1.75;
const MIN_FACE = 0.14;

function catmull(a: number, b: number, c: number, d: number, t: number) {
  return (
    0.5 *
    (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
  );
}

export function createPath(controls: RibbonPoint[]): RibbonPath {
  const points: RibbonPoint[] = [];
  const last = controls.length - 1;
  for (let index = 0; index < last; index++) {
    const a = controls[Math.max(0, index - 1)];
    const b = controls[index];
    const c = controls[index + 1];
    const d = controls[Math.min(last, index + 2)];
    for (let step = 0; step < SAMPLES_PER_SEGMENT; step++) {
      const t = step / SAMPLES_PER_SEGMENT;
      points.push({
        x: catmull(a.x, b.x, c.x, d.x, t),
        y: catmull(a.y, b.y, c.y, d.y, t),
        z: catmull(a.z, b.z, c.z, d.z, t),
      });
    }
  }
  points.push(controls[last]);

  const distances = [0];
  for (let index = 1; index < points.length; index++) {
    const step = Math.hypot(
      points[index].x - points[index - 1].x,
      points[index].y - points[index - 1].y,
    );
    distances.push(distances[index - 1] + step);
  }
  const length = distances[distances.length - 1];

  const at = (progress: number) => {
    const target = Math.min(1, Math.max(0, progress)) * length;
    let low = 0;
    let high = distances.length - 1;
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if (distances[middle] <= target) low = middle;
      else high = middle;
    }
    const span = distances[high] - distances[low] || 1;
    const t = (target - distances[low]) / span;
    const a = points[low];
    const b = points[high];
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t };
  };

  return { length, at };
}

export function createRibbonPainter(
  back: HTMLCanvasElement,
  front: HTMLCanvasElement,
  textureSrc: string,
) {
  const texture = new Image();
  texture.src = textureSrc;
  const layers = [back, front].map((canvas) => ({ canvas, context: canvas.getContext("2d") }));
  let ratio = 1;
  let dirty = false;

  const resize = () => {
    ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    layers.forEach(({ canvas }) => {
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
    });
  };

  const clear = () => {
    if (!dirty) return;
    layers.forEach(({ canvas, context }) => {
      context?.setTransform(1, 0, 0, 1, 0, 0);
      context?.clearRect(0, 0, canvas.width, canvas.height);
    });
    dirty = false;
  };

  const draw = ({ path, from, to, width, twist }: RibbonStroke) => {
    clear();
    const distance = (to - from) * path.length;
    if (distance < SLICE || !texture.complete || !texture.naturalWidth) return;
    dirty = true;
    const count = Math.ceil(distance / SLICE);
    const textureSpan = texture.naturalWidth - SLICE * 4;
    const points = Array.from({ length: count + 1 }, (_, index) =>
      path.at(from + ((to - from) * index) / count),
    );

    for (let index = 0; index < count; index++) {
      const progress = from + ((to - from) * (index + 1)) / count;
      const current = points[index];
      const next = points[index + 1];
      const before = points[Math.max(0, index - TANGENT_REACH)];
      const after = points[Math.min(count, index + 1 + TANGENT_REACH)];
      const length = Math.hypot(next.x - current.x, next.y - current.y) || 0.01;
      const reach = Math.hypot(after.x - before.x, after.y - before.y) || 0.01;
      const cos = (after.x - before.x) / reach;
      const sin = (after.y - before.y) / reach;
      const context = layers[current.z >= 0 ? 1 : 0].context;
      const turn = Math.cos(twist(progress));
      const face = Math.max(MIN_FACE, Math.abs(turn));
      const height = width * face * (1 + current.z * 0.22);
      const travel = (count - index) * SLICE * 2;
      const lap = travel % (textureSpan * 2);
      const offset = lap > textureSpan ? textureSpan * 2 - lap : lap;

      if (context) {
        context.setTransform(
          cos * ratio,
          sin * ratio,
          -sin * ratio,
          cos * ratio,
          current.x * ratio,
          current.y * ratio,
        );
        context.drawImage(
          texture,
          offset,
          0,
          SLICE * 2,
          texture.naturalHeight,
          0,
          -height / 2,
          length + OVERLAP,
          height,
        );
        const shade = (turn < 0 ? 0.34 : 0) + (1 - face) * 0.38;
        if (shade > 0.02) {
          context.fillStyle = `rgb(60 4 0 / ${shade.toFixed(3)})`;
          context.fillRect(0, -height / 2, length + OVERLAP, height);
        }
        if (index === count - 1) {
          context.globalCompositeOperation = "destination-out";
          context.fillStyle = "#000";
          context.beginPath();
          context.moveTo(length + OVERLAP + 1, -height / 2);
          context.lineTo(-height * 0.42, 0);
          context.lineTo(length + OVERLAP + 1, height / 2);
          context.fill();
          context.globalCompositeOperation = "source-over";
        }
      }
    }
  };

  return { resize, clear, draw };
}
