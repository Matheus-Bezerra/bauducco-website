import { FERMENTATION_ART } from "@/data/fermentation-art.generated";

export const CANVAS_BOX = { height: 1.6, floor: 0.1 } as const;

const { stages, paper, rim } = FERMENTATION_ART;
const MAX_PIXEL_RATIO = 1.75;
const QUAD_MARGIN = 0.18;
const RAW_WIDTH = 0.52;
const RISEN_WIDTH = 1.12;
const MOLD_WIDTH = 0.95;
const TUCKED = { width: 0.84, height: 0.76, lift: 0.46 } as const;
const SETTLED = { width: 0.9, height: 0.505, lift: 0.36 } as const;
const DOME_WIDTH = { molded: 0.945, baking: 0.973, baked: 0.971 } as const;
const POKE_RADIUS = 0.17;

const VERTEX = `#version 300 es
in vec2 corner;
uniform vec4 rect;
uniform vec2 view;
uniform float margin;
uniform float floorLine;
out vec2 point;
void main() {
  vec2 local = mix(vec2(-0.5 - margin, -margin), vec2(0.5 + margin, 1.0 + margin), corner);
  point = rect.xy + local * rect.zw;
  gl_Position = vec4(point.x * 2.0 / view.x, (point.y + floorLine) * 2.0 / view.y - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 point;
uniform vec4 rect;
uniform sampler2D first;
uniform sampler2D second;
uniform float blend;
uniform float opacity;
uniform vec3 dome;
uniform vec2 domeWidth;
uniform float rim;
uniform vec3 poke;
uniform float radius;
uniform float lean;
uniform float heat;
out vec4 color;

vec4 pick(sampler2D image, vec2 uv, float top, float wide) {
  float v = uv.y;
  if (rim > 0.0 && uv.y < rim) {
    float current = mix(dome.x, dome.y, dome.z);
    float spread = wide / mix(domeWidth.x, domeWidth.y, dome.z);
    uv.x = 0.5 + (uv.x - 0.5) * mix(1.0, spread, smoothstep(0.0, 0.06, rim - uv.y));
    v = rim - (rim - uv.y) * (rim - top) / (rim - current);
  }
  vec2 inside = step(vec2(0.0), vec2(uv.x, v)) * step(vec2(uv.x, v), vec2(1.0));
  return texture(image, vec2(uv.x, v)) * inside.x * inside.y;
}

void main() {
  vec2 away = point - poke.xy;
  float falloff = exp(-dot(away, away) / (radius * radius));
  vec2 bent = point + away * falloff * poke.z * 1.25;
  bent.x -= lean * bent.y * bent.y;
  vec2 local = (bent - rect.xy) / rect.zw;
  vec2 uv = vec2(local.x + 0.5, 1.0 - local.y);
  vec4 base = mix(pick(first, uv, dome.x, domeWidth.x), pick(second, uv, dome.y, domeWidth.y), blend);
  float slope = dot(away / radius, vec2(0.6, -0.8)) * falloff * poke.z;
  float shade = max(0.2, 1.0 + slope * 0.4 - falloff * poke.z * 0.06);
  base.rgb *= pow(vec3(shade), vec3(0.55, 1.0, 1.7));
  vec3 warm = base.rgb * vec3(1.12, 0.86, 0.62) + base.a * vec3(0.10, 0.03, 0.0);
  base.rgb = min(mix(base.rgb, warm, heat), vec3(base.a));
  color = base * opacity;
}`;

type Rect = { x: number; y: number; width: number; height: number };
type Sprite = {
  rect: Rect;
  first: number;
  second: number;
  blend: number;
  opacity?: number;
  dome?: [number, number, number];
  domeWidth?: [number, number];
};

export type DoughState = {
  step: number;
  heat: number;
  lean: number;
  breath: number;
  poke: { x: number; y: number; amount: number };
};

export type DoughShape = { width: number; height: number; lift: number };

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const smooth = (value: number, start: number, end: number) => {
  const t = clamp01((value - start) / (end - start));
  return t * t * (3 - 2 * t);
};
const ratio = (image: { width: number; height: number }) => image.height / image.width;
const moldHeight = MOLD_WIDTH * ratio(stages.molded);

function doughRect(step: number, breath: number): Rect {
  const grow = smooth(step, 0, 1);
  const tuck = smooth(step, 1.05, 1.5);
  const fall = clamp01((step - 1.5) / 0.22) ** 2;
  const wide = mix(RAW_WIDTH, RISEN_WIDTH, grow);
  const tall = wide * mix(ratio(stages.raw), ratio(stages.risen), grow);
  return {
    x: 0,
    y: mix(tuck * TUCKED.lift, SETTLED.lift, fall),
    width: mix(mix(wide, TUCKED.width, tuck), SETTLED.width, fall) * (1 + breath * 0.012),
    height: mix(mix(tall, TUCKED.height, tuck), SETTLED.height, fall) * (1 + breath * 0.02),
  };
}

export function doughShape(step: number, breath: number): DoughShape {
  if (step < 1.75) {
    const rect = doughRect(step, breath);
    return { width: rect.width, height: rect.height + rect.y, lift: rect.y };
  }
  const top = mix(stages.molded.top, stages.baking.top, smooth(step, 2, 3));
  return { width: MOLD_WIDTH, height: moldHeight * (1 - top), lift: 0 };
}

function sprites({ step, breath }: DoughState, entry: number): Sprite[] {
  const list: Sprite[] = [];
  const settled = smooth(step, 1.75, 1.95);
  if (settled < 1) {
    list.push({
      rect: doughRect(step, breath),
      first: 0,
      second: 1,
      blend: smooth(step, 0.2, 0.8),
    });
    const arrive = 1 - smooth(step, 1.05, 1.45);
    if (step > 1.05) {
      list.push({
        rect: { x: arrive * entry, y: 0, width: MOLD_WIDTH, height: moldHeight },
        first: 5,
        second: 5,
        blend: 0,
      });
    }
  }
  if (settled > 0) {
    const late = step > 3;
    const progress = late ? smooth(step, 3, 4) : smooth(step, 2, 3);
    const from = late ? stages.baking : stages.molded;
    const to = late ? stages.baked : stages.baking;
    list.push({
      rect: { x: 0, y: 0, width: MOLD_WIDTH, height: moldHeight },
      first: late ? 3 : 2,
      second: late ? 4 : 3,
      blend: late ? progress : smooth(step, 2.2, 2.7),
      opacity: settled,
      dome: [from.top, to.top, progress],
      domeWidth: late
        ? [DOME_WIDTH.baking, DOME_WIDTH.baked]
        : [DOME_WIDTH.molded, DOME_WIDTH.baking],
    });
  }
  return list;
}

const SOURCES = [stages.raw, stages.risen, stages.molded, stages.baking, stages.baked, paper];

function compile(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

export async function createDoughCanvas(canvas: HTMLCanvasElement, isActive: () => boolean) {
  const images = await Promise.all(
    SOURCES.map(async ({ src }) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      return image;
    }),
  );

  if (!isActive()) return null;
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const program = compile(gl);
  if (!program) return null;

  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const textures = images.map((image) => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  });

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const at = {
    rect: uniform("rect"),
    blend: uniform("blend"),
    opacity: uniform("opacity"),
    dome: uniform("dome"),
    domeWidth: uniform("domeWidth"),
    view: uniform("view"),
    rim: uniform("rim"),
    poke: uniform("poke"),
    lean: uniform("lean"),
    heat: uniform("heat"),
  };
  gl.uniform1i(uniform("first"), 0);
  gl.uniform1i(uniform("second"), 1);
  gl.uniform1f(uniform("margin"), QUAD_MARGIN);
  gl.uniform1f(uniform("radius"), POKE_RADIUS);
  gl.uniform1f(uniform("floorLine"), CANVAS_BOX.floor);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let viewWidth = 1;

  return {
    resize() {
      viewWidth = (canvas.clientWidth / canvas.clientHeight) * CANVAS_BOX.height;
      const density = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
      canvas.width = Math.round(canvas.clientWidth * density);
      canvas.height = Math.round(canvas.clientHeight * density);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(state: DoughState) {
      gl.uniform2f(at.view, viewWidth, CANVAS_BOX.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(at.lean, state.lean);
      gl.uniform1f(at.heat, state.heat);
      gl.uniform3f(at.poke, state.poke.x, state.poke.y, state.poke.amount);
      for (const sprite of sprites(state, (viewWidth + MOLD_WIDTH) / 2)) {
        const { rect, dome } = sprite;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textures[sprite.first]);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, textures[sprite.second]);
        gl.uniform4f(at.rect, rect.x, rect.y, rect.width, rect.height);
        gl.uniform1f(at.blend, sprite.blend);
        gl.uniform1f(at.opacity, sprite.opacity ?? 1);
        gl.uniform1f(at.rim, dome ? rim : 0);
        gl.uniform3f(at.dome, ...(dome ?? ([0, 0, 0] as const)));
        gl.uniform2f(at.domeWidth, ...(sprite.domeWidth ?? ([1, 1] as const)));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    },
    destroy() {
      textures.forEach((texture) => gl.deleteTexture(texture));
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

export type DoughCanvas = NonNullable<Awaited<ReturnType<typeof createDoughCanvas>>>;
