const LINE = 0.98;
const BASELINE = 0.76;
const MAX_RATIO = 1.5;
const PILE = { share: 0.075, min: 7, seconds: 5, taper: 0.07 } as const;
const BLOW = { radius: 0.09, min: 70, push: 0.55, max: 900 } as const;
const FLAKES = { desktop: 170, mobile: 80, blown: 260 } as const;
const SOFTEN = 7;
const WHITE = "#fffdf9";

type Flake = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  fall: number;
  size: number;
  phase: number;
  life: number;
};
type Line = { text: string; color: string };
export type SnowLayout = { lines: Line[]; size: number; top: number };

export function measureSize(lines: string[], width: number, family: string, max: number) {
  const pen = document.createElement("canvas").getContext("2d");
  if (!pen) return max;
  let size = max;
  for (let pass = 0; pass < 4; pass++) {
    pen.font = `900 ${size}px ${family}`;
    const wide = Math.max(...lines.map((line) => pen.measureText(line).width));
    size = Math.min(max, (size * width) / wide);
  }
  return size * 0.985;
}

export const lineHeight = LINE;

export function createSnowScene(canvas: HTMLCanvasElement, family: string, still: boolean) {
  const context = canvas.getContext("2d");
  const shape = document.createElement("canvas");
  const shapeContext = shape.getContext("2d", { willReadFrequently: true });
  if (!context || !shapeContext) throw new Error("canvas 2D indisponível");
  const pen = context;
  const shapePen = shapeContext;

  let width = 0;
  let height = 0;
  let ratio = 1;
  let layout: SnowLayout = { lines: [], size: 0, top: 0 };
  let tops: Int32Array[] = [];
  let caps: Float32Array[] = [];
  let piles: Float32Array[] = [];
  const falling: Flake[] = [];
  const blown: Flake[] = [];

  const spawn = (anywhere: boolean): Flake => {
    const near = Math.random() ** 2;
    return {
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : -10,
      vx: 0,
      vy: 0,
      fall: 34 + near * 70,
      size: 0.8 + near * 2.2,
      phase: Math.random() * 7,
      life: 1,
    };
  };

  const drawText = (target: CanvasRenderingContext2D, index: number, rise: number) => {
    const { lines, size, top } = layout;
    const lineTop = top + index * size * LINE;
    target.save();
    target.beginPath();
    target.rect(0, lineTop - size * 0.2, width, size * 1.24);
    if (rise < 1) target.clip();
    target.font = `900 ${size}px ${family}`;
    target.fillStyle = lines[index].color;
    target.textAlign = "center";
    target.fillText(lines[index].text, width / 2, lineTop + size * (BASELINE + (1 - rise) * 1.25));
    target.restore();
  };

  const soften = (surface: Int32Array, cap: Float32Array, from: number, to: number) => {
    const crest = Array.from({ length: to - from }, (_, at) => surface[from + at] - cap[from + at]);
    for (let at = 0; at < crest.length; at++) {
      const reach = Math.min(SOFTEN, at, crest.length - 1 - at);
      let sum = 0;
      for (let near = at - reach; near <= at + reach; near++) sum += crest[near];
      cap[from + at] = Math.max(0, surface[from + at] - sum / (reach * 2 + 1));
    }
  };

  const findSurfaces = () => {
    const { lines, size, top } = layout;
    shape.width = Math.max(1, Math.round(width));
    const tall = Math.ceil(size * 1.24);
    shape.height = Math.max(1, tall);
    const reach = Math.max(3, size * PILE.taper);
    const peak = Math.max(PILE.min, size * PILE.share);
    tops = [];
    caps = [];
    piles = lines.map((_, line) => {
      const offset = Math.round(top + line * size * LINE - size * 0.2);
      shapePen.clearRect(0, 0, shape.width, shape.height);
      shapePen.save();
      shapePen.translate(0, -offset);
      drawText(shapePen, line, 1);
      shapePen.restore();
      const { data } = shapePen.getImageData(0, 0, shape.width, shape.height);
      const surface = new Int32Array(shape.width).fill(-1);
      for (let x = 0; x < shape.width; x++) {
        for (let y = 0; y < shape.height; y++) {
          if (data[(y * shape.width + x) * 4 + 3] > 127) {
            surface[x] = y + offset;
            break;
          }
        }
      }
      const cap = new Float32Array(shape.width);
      let start = 0;
      for (let x = 1; x <= shape.width; x++) {
        const joined =
          x < shape.width &&
          surface[x] >= 0 &&
          surface[x - 1] >= 0 &&
          Math.abs(surface[x] - surface[x - 1]) <= 4;
        if (joined) continue;
        for (let at = start; at < x && surface[at] >= 0; at++) {
          const edge = Math.min(1, (Math.min(at - start, x - 1 - at) + 0.5) / reach);
          const ahead = surface[Math.min(x - 1, at + 3)];
          const behind = surface[Math.max(start, at - 3)];
          const slope = Math.abs(ahead - behind) / 6;
          const drift = 0.72 + 0.18 * Math.sin(at * 0.031 + line) + 0.1 * Math.sin(at * 0.11);
          cap[at] = peak * drift * Math.sqrt(edge * (2 - edge)) * Math.max(0.12, 1 - slope * 0.6);
        }
        soften(surface, cap, start, x);
        start = x;
      }
      tops.push(surface);
      caps.push(cap);
      return still ? cap.slice() : new Float32Array(shape.width);
    });
  };

  return {
    resize(nextWidth: number, nextHeight: number) {
      width = nextWidth;
      height = nextHeight;
      ratio = Math.min(window.devicePixelRatio || 1, MAX_RATIO);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      const count = width < 900 ? FLAKES.mobile : FLAKES.desktop;
      falling.length = Math.min(falling.length, count);
      while (falling.length < count) falling.push(spawn(true));
    },

    setLayout(next: SnowLayout) {
      layout = next;
      findSurfaces();
    },

    blow(x: number, y: number, vx: number, vy: number) {
      const radius = Math.max(BLOW.min, width * BLOW.radius);
      const limit = (speed: number) => Math.max(-BLOW.max, Math.min(BLOW.max, speed));
      const pushX = limit(vx) * BLOW.push;
      const pushY = limit(vy) * BLOW.push;
      falling.forEach((flake) => {
        const force = 1 - Math.hypot(flake.x - x, flake.y - y) / radius;
        if (force <= 0) return;
        flake.vx += pushX * force;
        flake.vy += pushY * force;
      });
      piles.forEach((pile, line) => {
        const from = Math.max(0, Math.floor(x - radius));
        const to = Math.min(pile.length - 1, Math.ceil(x + radius));
        for (let at = from; at <= to; at++) {
          if (pile[at] < 0.5) continue;
          const force = 1 - Math.hypot(at - x, tops[line][at] - y) / radius;
          if (force <= 0) continue;
          const lost = pile[at] * Math.min(1, force * 0.9);
          pile[at] -= lost;
          if (blown.length >= FLAKES.blown || Math.random() > lost * 0.09) continue;
          blown.push({
            x: at,
            y: tops[line][at] - lost,
            vx: pushX * (0.4 + Math.random()) + (Math.random() - 0.5) * 120,
            vy: pushY * 0.5 - 50 - Math.random() * 150,
            fall: 60 + Math.random() * 60,
            size: 0.9 + Math.random() * 2.4,
            phase: Math.random() * 7,
            life: 1,
          });
        }
      });
    },

    draw(now: number, seconds: number, rises: number[], growth: number) {
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
      pen.clearRect(0, 0, width, height);

      const move = (flake: Flake) => {
        const drag = Math.exp(-seconds * 1.7);
        flake.vx *= drag;
        flake.vy *= drag;
        flake.x += (flake.vx + Math.sin(now * 0.9 + flake.phase) * 13) * seconds;
        flake.y += (flake.vy + flake.fall) * seconds;
      };
      const paint = (flake: Flake, alpha: number) => {
        pen.globalAlpha = alpha;
        pen.beginPath();
        pen.arc(flake.x, flake.y, flake.size, 0, 7);
        pen.fill();
      };

      pen.fillStyle = WHITE;
      falling.forEach((flake, index) => {
        move(flake);
        if (flake.y > height + 10 || flake.x < -60 || flake.x > width + 60) {
          falling[index] = spawn(false);
          return;
        }
        const fade = Math.min(1, Math.max(0, (height - flake.y) / (height * 0.3)));
        paint(flake, (0.25 + (flake.size / 3) * 0.6) * fade);
      });
      pen.globalAlpha = 1;

      layout.lines.forEach((_, line) => {
        const rise = rises[line] ?? rises.at(-1) ?? 1;
        if (rise > 0) drawText(pen, line, rise);
        const pile = piles[line];
        const gain = still ? 0 : (1 - Math.exp(-seconds / PILE.seconds)) * growth;
        pen.fillStyle = WHITE;
        pen.beginPath();
        for (let x = 0; x < pile.length; x++) {
          if (tops[line][x] < 0) continue;
          pile[x] += (caps[line][x] - pile[x]) * gain;
          if (pile[x] > 0.4) pen.rect(x, tops[line][x] - pile[x], 1.3, pile[x] + 1.5);
        }
        pen.fill();
      });

      pen.fillStyle = WHITE;
      for (let index = blown.length - 1; index >= 0; index--) {
        const flake = blown[index];
        move(flake);
        flake.life -= seconds * 0.5;
        if (flake.life <= 0) blown.splice(index, 1);
        else paint(flake, Math.min(1, flake.life * 1.6));
      }
      pen.globalAlpha = 1;
    },
  };
}
