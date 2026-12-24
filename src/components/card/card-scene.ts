import { CARD, CARD_BITS, CARD_LOOKS, CARD_TEAM_LINE } from "@/data/card";
import { CARD_ART } from "@/data/card-art.generated";
import { HERO_ART } from "@/data/hero-art.generated";
import { TEAM_ART } from "@/data/team-art.generated";
import type { CardContent, TeamBitKind } from "@/data/types";

export const CARD_SIZE = { width: 1080, height: 1350 } as const;
export const STENCIL = { x: 90, y: 398, width: 900, height: 344 } as const;

const PANEL = { x: 60, y: 172, width: 960, bottom: 1286, rise: 290 } as const;
const NAME_AREA = { width: 810, height: 270, maxSize: 260, line: 0.94 } as const;
const LOGO_TAG = { y: 52, width: 392, height: 148, logo: 300 } as const;
const LOAF = { width: 436, bottom: 1284 } as const;
const STAMP = { size: 320, grains: 1500, variants: 6 } as const;
const PROBE = { width: 90, height: 34 } as const;
const GRIT = { tries: 60000, reach: 9 } as const;
const KRAFT = "#CFA06A";
const GOLD = "#FDB71A";
const CREAM = "#FBF6EE";
const BITS = { ...HERO_ART.bits, ...TEAM_ART.bits } as const;

type Fonts = { display: string; text: string };
type Pen = CanvasRenderingContext2D;
type NameLayout = { lines: string[]; size: number; ascent: number; height: number };

function layer(width: number, height: number, readBack = false) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext("2d", { willReadFrequently: readBack });
  if (!pen) throw new Error("canvas 2D indisponível");
  return { canvas, pen };
}

function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

async function loadImage(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

async function loadFonts(): Promise<Fonts> {
  const style = getComputedStyle(document.documentElement);
  const display = `${style.getPropertyValue("--font-fraunces")}, Georgia, serif`;
  const text = `${style.getPropertyValue("--font-inter")}, system-ui, sans-serif`;
  await Promise.all([
    document.fonts.load(`900 100px ${display}`),
    document.fonts.load(`500 40px ${text}`),
  ]);
  return { display, text };
}

async function loadAssets() {
  const kinds = Object.keys(BITS) as TeamBitKind[];
  const [logo, sugar, panettone, chocottone, fonts, ...bits] = await Promise.all([
    loadImage(CARD_ART.logo.src),
    loadImage(CARD_ART.sugar.src),
    loadImage(HERO_ART.loaf.cut.src),
    loadImage(TEAM_ART.loaf.src),
    loadFonts(),
    ...kinds.map((kind) => loadImage(BITS[kind].src)),
  ]);
  return {
    logo,
    sugar,
    fonts,
    loaves: { panettone, chocottone },
    bits: Object.fromEntries(kinds.map((kind, index) => [kind, bits[index]])) as Record<
      TeamBitKind,
      HTMLImageElement
    >,
  };
}

type Assets = Awaited<ReturnType<typeof loadAssets>>;

function drawStar(pen: Pen, x: number, y: number, radius: number) {
  pen.beginPath();
  pen.moveTo(x, y - radius);
  pen.quadraticCurveTo(x, y, x + radius, y);
  pen.quadraticCurveTo(x, y, x, y + radius);
  pen.quadraticCurveTo(x, y, x - radius, y);
  pen.quadraticCurveTo(x, y, x, y - radius);
  pen.fill();
}

function tracePanel(pen: Pen, inset: number) {
  const left = PANEL.x + inset;
  const right = PANEL.x + PANEL.width - inset;
  const top = PANEL.y + inset;
  const bottom = PANEL.bottom - inset;
  const shoulder = PANEL.y + PANEL.rise;
  const corner = 34 - inset * 0.6;
  pen.beginPath();
  pen.moveTo(left, shoulder);
  pen.ellipse((left + right) / 2, shoulder, (right - left) / 2, shoulder - top, 0, Math.PI, 0);
  pen.lineTo(right, bottom - corner);
  pen.arcTo(right, bottom, right - corner, bottom, corner);
  pen.lineTo(left + corner, bottom);
  pen.arcTo(left, bottom, left, bottom - corner, corner);
  pen.closePath();
}

function drawBase(pen: Pen, content: CardContent, assets: Assets) {
  const { width, height } = CARD_SIZE;
  const center = width / 2;
  const look = CARD_LOOKS[content.team];
  const random = seeded(29);

  pen.globalAlpha = 1;
  pen.fillStyle = look.paper;
  pen.fillRect(0, 0, width, height);
  pen.fillStyle = look.star;
  for (let index = 0; index < 46; index++) {
    pen.globalAlpha = 0.45 + random() * 0.5;
    drawStar(pen, random() * width, random() * 480, 6 + random() * 12);
  }
  pen.globalAlpha = 1;

  const shade = pen.createLinearGradient(0, PANEL.y, 0, PANEL.bottom);
  shade.addColorStop(0, look.panel[0]);
  shade.addColorStop(1, look.panel[1]);
  tracePanel(pen, 0);
  pen.fillStyle = shade;
  pen.fill();
  tracePanel(pen, 14);
  pen.strokeStyle = GOLD;
  pen.globalAlpha = 0.55;
  pen.lineWidth = 2.5;
  pen.stroke();
  pen.globalAlpha = 1;

  pen.fillStyle = CREAM;
  pen.beginPath();
  pen.roundRect(
    center - LOGO_TAG.width / 2,
    LOGO_TAG.y,
    LOGO_TAG.width,
    LOGO_TAG.height,
    LOGO_TAG.height / 2,
  );
  pen.fill();
  const logoHeight = (LOGO_TAG.logo * assets.logo.height) / assets.logo.width;
  pen.drawImage(
    assets.logo,
    center - LOGO_TAG.logo / 2,
    LOGO_TAG.y + (LOGO_TAG.height - logoHeight) / 2,
    LOGO_TAG.logo,
    logoHeight,
  );

  pen.textAlign = "center";
  pen.textBaseline = "alphabetic";
  pen.fillStyle = GOLD;
  if (content.name) {
    pen.font = `800 66px ${assets.fonts.display}`;
    pen.fillText(CARD.greeting, center, 336);
  }
  const line = CARD_TEAM_LINE[content.team];
  pen.font = `800 58px ${assets.fonts.display}`;
  pen.fillText(content.name ? line.named : line.plain, center, 818);
  pen.fillStyle = CREAM;
  pen.font = `500 33px ${assets.fonts.text}`;
  pen.fillText(content.message, center, 880);

  const loaf = assets.loaves[content.team];
  const loafHeight = (LOAF.width * loaf.height) / loaf.width;
  pen.save();
  tracePanel(pen, 0);
  pen.clip();
  const glow = pen.createRadialGradient(center, 1110, 40, center, 1110, 460);
  glow.addColorStop(0, "rgb(253 183 26 / 0.34)");
  glow.addColorStop(1, "rgb(253 183 26 / 0)");
  pen.fillStyle = glow;
  pen.fillRect(0, 640, width, 660);
  pen.shadowColor = "rgb(0 0 0 / 0.55)";
  pen.shadowBlur = 34;
  pen.shadowOffsetY = 10;
  pen.drawImage(loaf, center - LOAF.width / 2, LOAF.bottom - loafHeight, LOAF.width, loafHeight);
  pen.shadowBlur = 16;
  CARD_BITS[content.team].forEach(({ kind, x, y, size, rotate }) => {
    const bit = assets.bits[kind];
    pen.save();
    pen.translate(x, y);
    pen.rotate((rotate * Math.PI) / 180);
    const bitHeight = (size * bit.height) / bit.width;
    pen.drawImage(bit, -size / 2, -bitHeight / 2, size, bitHeight);
    pen.restore();
  });
  pen.restore();

  pen.fillStyle = look.credit;
  pen.font = `600 24px ${assets.fonts.text}`;
  pen.fillText(CARD.credit, center, 1327);
}

function layoutName(pen: Pen, text: string, family: string): NameLayout {
  const words = text.split(" ");
  const options = [[text]];
  for (let index = 1; index < words.length; index++) {
    options.push([words.slice(0, index).join(" "), words.slice(index).join(" ")]);
  }
  pen.font = `900 100px ${family}`;
  const fits = options.map((lines) => {
    const boxes = lines.map((line) => pen.measureText(line));
    const wide = Math.max(
      ...boxes.map((box) => box.actualBoundingBoxLeft + box.actualBoundingBoxRight),
    );
    const ascent = boxes[0].actualBoundingBoxAscent;
    const descent = boxes[boxes.length - 1].actualBoundingBoxDescent;
    const tall = ascent + descent + (lines.length - 1) * 100 * NAME_AREA.line;
    const size = Math.min(
      NAME_AREA.maxSize,
      (NAME_AREA.width / wide) * 100,
      (NAME_AREA.height / tall) * 100,
    );
    return { lines, size, ascent: (ascent * size) / 100, height: (tall * size) / 100 };
  });
  return fits.reduce((best, option) => (option.size > best.size ? option : best));
}

function makeStamps() {
  return Array.from({ length: STAMP.variants }, (_, variant) => {
    const { canvas, pen } = layer(STAMP.size, STAMP.size);
    const random = seeded(101 + variant * 977);
    const half = STAMP.size / 2;
    pen.fillStyle = "#fff";
    for (let index = 0; index < STAMP.grains; index++) {
      const angle = random() * Math.PI * 2;
      const reach = Math.sqrt(random()) * (0.55 + random() * 0.42) * half;
      const radius = 0.6 + random() ** 3 * 2.6;
      pen.globalAlpha = 0.35 + random() * 0.6;
      pen.beginPath();
      pen.arc(half + Math.cos(angle) * reach, half + Math.sin(angle) * reach, radius, 0, 7);
      pen.fill();
    }
    return canvas;
  });
}

export async function createCardScene(card: HTMLCanvasElement, stencil: HTMLCanvasElement) {
  const assets = await loadAssets();
  const { width, height } = CARD_SIZE;
  card.width = width;
  card.height = height;
  stencil.width = STENCIL.width;
  stencil.height = STENCIL.height;
  const cardPen = card.getContext("2d");
  const stencilPen = stencil.getContext("2d");
  if (!cardPen || !stencilPen) throw new Error("canvas 2D indisponível");

  const base = layer(width, height);
  const mask = layer(width, height);
  const loose = layer(width, height);
  const glyph = layer(STENCIL.width, STENCIL.height);
  const grit = layer(STENCIL.width, STENCIL.height, true);
  const letters = layer(STENCIL.width, STENCIL.height);
  const sheet = layer(STENCIL.width, STENCIL.height);
  const sheetSugar = layer(STENCIL.width, STENCIL.height);
  const probe = layer(PROBE.width, PROBE.height, true);
  const stamps = makeStamps();
  const texture = cardPen.createPattern(assets.sugar, "repeat");

  let word = "";
  let inkTotal = 1;
  let dirty = true;
  let looseAlpha = 1;
  let looseDrop = 0;

  const ink = (source: CanvasImageSource) => {
    probe.pen.clearRect(0, 0, PROBE.width, PROBE.height);
    probe.pen.drawImage(source, 0, 0, PROBE.width, PROBE.height);
    const { data } = probe.pen.getImageData(0, 0, PROBE.width, PROBE.height);
    let sum = 0;
    for (let index = 3; index < data.length; index += 4) sum += data[index];
    return sum;
  };

  const powder = (pen: Pen, alpha = 1) => {
    if (!texture) return;
    pen.globalCompositeOperation = "source-in";
    pen.globalAlpha = alpha;
    pen.fillStyle = texture;
    pen.fillRect(0, 0, pen.canvas.width, pen.canvas.height);
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = "source-over";
  };

  const roughen = () => {
    const { pen } = grit;
    const { width: wide, height: tall } = STENCIL;
    pen.globalCompositeOperation = "source-over";
    pen.clearRect(0, 0, wide, tall);
    pen.drawImage(glyph.canvas, 0, 0);
    const { data } = pen.getImageData(0, 0, wide, tall);
    const solid = (x: number, y: number) =>
      data[(Math.round(y) * wide + Math.round(x)) * 4 + 3] > 127;
    const random = seeded(53);
    pen.fillStyle = "#fff";
    for (let index = 0; index < GRIT.tries; index++) {
      const x = GRIT.reach + random() * (wide - GRIT.reach * 2 - 1);
      const y = GRIT.reach + random() * (tall - GRIT.reach * 2 - 1);
      const angle = random() * Math.PI * 2;
      const inside = solid(x, y);
      const reach = random() ** 2 * (inside ? 3.5 : GRIT.reach);
      if (solid(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach) === inside) continue;
      pen.globalCompositeOperation = inside ? "destination-out" : "source-over";
      pen.globalAlpha = inside ? 0.75 : 0.9;
      pen.beginPath();
      pen.arc(x, y, 0.6 + random() * 1.3, 0, 7);
      pen.fill();
    }
    pen.globalAlpha = 1;
  };

  const cutStencil = () => {
    const { pen } = glyph;
    const layout = layoutName(pen, word, assets.fonts.display);
    pen.clearRect(0, 0, STENCIL.width, STENCIL.height);
    pen.font = `900 ${layout.size}px ${assets.fonts.display}`;
    pen.textAlign = "center";
    pen.fillStyle = "#fff";
    const top = (STENCIL.height - layout.height) / 2 + layout.ascent;
    layout.lines.forEach((line, index) => {
      pen.fillText(line, STENCIL.width / 2, top + index * layout.size * NAME_AREA.line);
    });
    roughen();
    inkTotal = Math.max(1, ink(grit.canvas));

    sheet.pen.globalCompositeOperation = "source-over";
    sheet.pen.clearRect(0, 0, STENCIL.width, STENCIL.height);
    sheet.pen.fillStyle = KRAFT;
    sheet.pen.beginPath();
    sheet.pen.roundRect(10, 10, STENCIL.width - 20, STENCIL.height - 20, 22);
    sheet.pen.fill();
    const random = seeded(7);
    for (let index = 0; index < 900; index++) {
      sheet.pen.fillStyle = random() > 0.5 ? "rgb(75 42 26 / 0.1)" : "rgb(251 246 238 / 0.16)";
      sheet.pen.fillRect(
        12 + random() * (STENCIL.width - 60),
        12 + random() * (STENCIL.height - 26),
        6 + random() * 26,
        1.2,
      );
    }
    sheet.pen.globalCompositeOperation = "destination-out";
    sheet.pen.drawImage(glyph.canvas, 0, 0);
  };

  const clear = () => {
    mask.pen.clearRect(0, 0, width, height);
    looseAlpha = 1;
    looseDrop = 0;
    dirty = true;
  };

  const cropMask = (pen: Pen, shape: HTMLCanvasElement) => {
    pen.globalCompositeOperation = "source-over";
    pen.clearRect(0, 0, STENCIL.width, STENCIL.height);
    pen.drawImage(mask.canvas, -STENCIL.x, -STENCIL.y);
    pen.globalCompositeOperation = "destination-in";
    pen.drawImage(shape, 0, 0);
  };

  return {
    setContent(content: CardContent) {
      drawBase(base.pen, content, assets);
      dirty = true;
      const next = content.name || CARD.greeting;
      if (next === word) return false;
      word = next;
      cutStencil();
      clear();
      return true;
    },

    clear,

    sprinkle(x: number, y: number) {
      const { pen } = mask;
      const stamp = stamps[Math.floor(Math.random() * stamps.length)];
      pen.save();
      pen.translate(x, y);
      pen.rotate(Math.random() * Math.PI * 2);
      pen.drawImage(stamp, -STAMP.size / 2, -STAMP.size / 2);
      pen.restore();
      dirty = true;
    },

    coverage() {
      cropMask(letters.pen, grit.canvas);
      return ink(letters.canvas) / inkTotal;
    },

    fill(alpha: number) {
      mask.pen.globalAlpha = alpha;
      mask.pen.fillStyle = "#fff";
      mask.pen.fillRect(STENCIL.x + 12, STENCIL.y + 12, STENCIL.width - 24, STENCIL.height - 24);
      mask.pen.globalAlpha = 1;
      dirty = true;
    },

    shed(progress: number) {
      looseAlpha = 1 - progress;
      looseDrop = progress * 70;
      dirty = true;
    },

    render() {
      if (!dirty) return;
      dirty = false;
      cardPen.drawImage(base.canvas, 0, 0);

      if (looseAlpha > 0) {
        loose.pen.clearRect(0, 0, width, height);
        loose.pen.drawImage(mask.canvas, 0, 0);
        loose.pen.clearRect(
          STENCIL.x + 10,
          STENCIL.y + 10,
          STENCIL.width - 20,
          STENCIL.height - 20,
        );
        powder(loose.pen);
        cardPen.globalAlpha = looseAlpha;
        cardPen.drawImage(loose.canvas, 0, looseDrop);
        cardPen.globalAlpha = 1;
      }

      cropMask(letters.pen, grit.canvas);
      powder(letters.pen);
      cardPen.save();
      cardPen.shadowColor = "rgb(0 0 0 / 0.6)";
      cardPen.shadowBlur = 9;
      cardPen.shadowOffsetY = 5;
      cardPen.drawImage(letters.canvas, STENCIL.x, STENCIL.y);
      cardPen.restore();

      cropMask(sheetSugar.pen, sheet.canvas);
      powder(sheetSugar.pen);
      stencilPen.clearRect(0, 0, STENCIL.width, STENCIL.height);
      stencilPen.save();
      stencilPen.shadowColor = "rgb(20 8 2 / 0.6)";
      stencilPen.shadowBlur = 9;
      stencilPen.shadowOffsetY = 5;
      stencilPen.drawImage(sheet.canvas, 0, 0);
      stencilPen.restore();
      stencilPen.drawImage(sheetSugar.canvas, 0, 0);
    },

    toBlob() {
      return new Promise<Blob>((resolve, reject) => {
        card.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("PNG vazio"))), "image/png");
      });
    },
  };
}

export type CardScene = Awaited<ReturnType<typeof createCardScene>>;
