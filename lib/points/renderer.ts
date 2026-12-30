import { FRAGMENT, VERTEX } from "./shaders";
import { buildShape, type Shape } from "./shapes";

export type Frame = {
  from: Shape;
  to: Shape;
  /** Transformação de `from` em `to`, de 0 a 1. */
  blend: number;
  time: number;
  dim: number;
  chop: number;
  /** Onda de choque do clique, de 0 a 1. Em 1, já passou. */
  shock: number;
  mouse: [number, number];
  narrow: boolean;
  /** Parte dos pontos a desenhar, de 0 a 1. */
  share: number;
};

export type Renderer = { draw: (frame: Frame) => void; dispose: () => void };

type View = [x: number, y: number, scale: number, light: number, turn: number, tilt: number];

const WIDE: Record<Shape, View> = {
  onda: [0.38, -0.08, 1.05, 0.95, 0.4, 0.62],
  som: [0.5, 0, 0.8, 0.85, 0.35, 0.1],
  quadra: [0.4, 0, 0.86, 1, -0.5, 0.62],
  carro: [0.42, -0.02, 0.82, 1, -0.65, 0.24],
  mar: [0, -0.45, 1.1, 0.8, 0, 0.35],
  barco: [0.45, -0.18, 0.95, 1, -0.35, 0.16],
};

const NARROW: Record<Shape, View> = {
  onda: [0.25, 0.02, 0.62, 0.8, 0.4, 0.62],
  som: [0.05, 0.28, 0.4, 0.9, 0.35, 0.1],
  quadra: [0, 0.3, 0.36, 1, -0.5, 0.7],
  carro: [0, 0.3, 0.38, 1, -0.65, 0.24],
  mar: [0, -0.5, 0.8, 0.6, 0, 0.35],
  barco: [0.1, -0.72, 0.5, 1, -0.35, 0.16],
};

const UNIFORMS = [
  "fromPlace", "toPlace", "fromTurn", "toTurn", "mouse",
  "aspect", "time", "blend", "dim", "size", "chop", "shock",
] as const;

/** Devolve null quando o aparelho não tem WebGL: a página funciona sem os pontos. */
export function createRenderer(canvas: HTMLCanvasElement, count: number): Renderer | null {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const uniform = Object.fromEntries(
    UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]),
  ) as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;

  const upload = (data: Float32Array<ArrayBuffer>) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return buffer;
  };
  const attribute = (name: string, size: number) => {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    return () => gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
  };

  const seeds = upload(Float32Array.from({ length: count * 2 }, Math.random));
  attribute("seed", 2)();
  const point = { from: attribute("from", 4), to: attribute("to", 4) };

  const shapes = new Map<Shape, WebGLBuffer>();
  const bind = (end: "from" | "to", shape: Shape) => {
    const buffer = shapes.get(shape) ?? upload(buildShape(shape, count));
    shapes.set(shape, buffer);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    point[end]();
  };

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  gl.clearColor(0, 0, 0, 1);

  return {
    draw({ from, to, blend, time, dim, chop, shock, mouse, narrow, share }) {
      const ratio = Math.min(devicePixelRatio, 2);
      const width = Math.round(canvas.clientWidth * ratio);
      const height = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }

      for (const [end, shape] of [["from", from], ["to", to]] as const) {
        const [x, y, scale, light, turn, tilt] = (narrow ? NARROW : WIDE)[shape];
        const sway = shape === "mar" ? 0 : Math.sin(time * 0.16) * 0.35;
        bind(end, shape);
        gl.uniform4f(uniform[`${end}Place`], x, y, scale, light);
        gl.uniform2f(uniform[`${end}Turn`], turn + sway, tilt);
      }
      gl.uniform2f(uniform.mouse, ...mouse);
      gl.uniform1f(uniform.aspect, width / height);
      gl.uniform1f(uniform.time, time);
      gl.uniform1f(uniform.blend, blend);
      gl.uniform1f(uniform.dim, dim);
      gl.uniform1f(uniform.size, (narrow ? 1.7 : 2.1) * ratio * Math.min(1.3, canvas.clientHeight / 800));
      gl.uniform1f(uniform.chop, chop);
      gl.uniform1f(uniform.shock, shock);

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, Math.floor(count * share));
    },
    dispose() {
      gl.deleteBuffer(seeds);
      shapes.forEach((buffer) => gl.deleteBuffer(buffer));
      gl.deleteProgram(program);
    },
  };
}
