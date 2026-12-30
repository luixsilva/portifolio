export const SHAPES = ["onda", "som", "quadra", "carro", "mar", "barco"] as const;
export type Shape = (typeof SHAPES)[number];

/** Como cada ponto se mexe. Os números são lidos pelo shader. */
export const MOTION = { still: 0, ripple: 1, level: 2, water: 3, ball: 4, road: 5, float: 6 } as const;

type Point = [x: number, y: number, z: number, motion: number];
type Vec2 = readonly [number, number];
/** Recebe o índice do ponto na parte e o total de pontos dela. */
type Part = (index: number, count: number) => Point;

const TAU = Math.PI * 2;

/** Gerador com semente fixa: a mesma forma sai igual em toda visita. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ponto a uma fração (0 a 1) do comprimento de uma linha quebrada. */
function along(points: readonly Vec2[]) {
  const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  return (fraction: number): Vec2 => {
    let left = fraction * total;
    let i = 0;
    while (i < lengths.length - 1 && left > lengths[i]) left -= lengths[i++];
    const t = Math.min(1, left / lengths[i]);
    const [[x1, y1], [x2, y2]] = [points[i], points[i + 1]];
    return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
  };
}

const rect = (x1: number, z1: number, x2: number, z2: number) =>
  along([[x1, z1], [x2, z1], [x2, z2], [x1, z2], [x1, z1]]);

const CAR_PROFILE: Vec2[] = [
  [-1, -0.25], [-1, -0.03], [-0.62, 0.07], [-0.34, 0.33], [0.2, 0.35],
  [0.52, 0.1], [0.93, 0.02], [1.02, -0.13], [1, -0.25], [-1, -0.25],
];

function partsOf(shape: Shape, total: number, random: () => number): [share: number, part: Part][] {
  const dense = total > 20_000;

  const sphere = (radius: number, y: number, motion: number): Part => () => {
    const height = random() * 2 - 1;
    const angle = random() * TAU;
    const ring = Math.sqrt(1 - height * height) * radius;
    return [Math.cos(angle) * ring, y + height * radius, Math.sin(angle) * ring, motion];
  };

  const water = (y: number): Part => (i, count) => {
    const columns = Math.round(Math.sqrt(count * 2.2));
    const rows = Math.ceil(count / columns);
    return [((i % columns) / columns - 0.5) * 5, y, (Math.floor(i / columns) / rows - 0.5) * 3.4, MOTION.water];
  };

  const ground = (line: (fraction: number) => Vec2): Part => (i, count) => {
    const [x, z] = line(i / count);
    return [x, -0.25, z, MOTION.still];
  };

  switch (shape) {
    case "onda": {
      const rings = dense ? 58 : 38;
      return [
        [0.8, (i, count) => {
          const perRing = Math.ceil(count / rings);
          const angle = ((i % perRing) / perRing) * TAU;
          const radius = 0.42 + (Math.floor(i / perRing) / rings) * 1.75;
          return [Math.cos(angle) * radius, 0, Math.sin(angle) * radius, MOTION.ripple];
        }],
        [0.2, sphere(0.62, 0.05, MOTION.still)],
      ];
    }
    case "som":
      return [
        [1, (i) => {
          const bar = i % 26;
          const angle = (Math.floor(random() * 12) / 12) * TAU;
          return [
            (bar / 26 - 0.5) * 2 + 0.02 + Math.cos(angle) * 0.024,
            ((Math.floor(random() * 34) / 34) * 2 - 1) * 0.95,
            Math.sin(angle) * 0.024,
            MOTION.level,
          ];
        }],
      ];
    case "quadra": {
      const goal = along([[-0.16, 0], [-0.16, 0.22], [0.16, 0.22], [0.16, 0]]);
      return [
        [0.16, ground(rect(-1.1, -0.7, 1.1, 0.7))],
        [0.04, ground(along([[0, -0.7], [0, 0.7]]))],
        [0.06, ground((t) => [Math.cos(t * TAU) * 0.22, Math.sin(t * TAU) * 0.22])],
        [0.06, ground(rect(-1.1, -0.36, -0.76, 0.36))],
        [0.06, ground(rect(0.76, -0.36, 1.1, 0.36))],
        [0.05, (i, count) => {
          const [z, y] = goal(i / count);
          return [i % 2 ? 1.1 : -1.1, y - 0.25, z, MOTION.still];
        }],
        [0.09, sphere(0.1, -0.15, MOTION.ball)],
        [0.48, (i, count) => {
          const columns = Math.round(Math.sqrt(count * 1.6));
          const rows = count / columns;
          return [((i % columns) / columns - 0.5) * 2.2, -0.25, (Math.floor(i / columns) / rows - 0.5) * 1.4, MOTION.still];
        }],
      ];
    }
    case "carro": {
      const profile = along(CAR_PROFILE);
      const slices = dense ? 17 : 10;
      return [
        [0.5, (i, count) => {
          const perSlice = Math.ceil(count / slices);
          const [x, y] = profile((i % perSlice) / perSlice);
          const cabin = y > 0.1 ? 0.86 : 1;
          return [x, y, (Math.floor(i / perSlice) / (slices - 1) - 0.5) * 0.84 * cabin, MOTION.still];
        }],
        [0.12, (i) => {
          const wheel = i % 4;
          const angle = random() * TAU;
          const radius = 0.19 * (i % 3 ? 1 : 0.6);
          return [
            (wheel < 2 ? -0.58 : 0.6) + Math.cos(angle) * radius,
            -0.24 + Math.sin(angle) * radius,
            (wheel % 2 ? 1 : -1) * (0.4 + random() * 0.05),
            MOTION.still,
          ];
        }],
        [0.1, (i, count) => [(i / count - 0.5) * 3.6, -0.43, i % 2 ? 0.78 : -0.78, MOTION.still]],
        [0.28, () => [
          (Math.floor(random() * 60) / 60) * 3.6 - 1.8,
          -0.43,
          random() < 0.35 ? 0 : random() * 1.5 - 0.75,
          MOTION.road,
        ]],
      ];
    }
    case "mar":
      return [[1, water(-0.35)]];
    case "barco": {
      const sail = (top: Vec2, mast: Vec2, clew: Vec2): Part => () => {
        let u = random();
        let v = random();
        if (u + v > 1) [u, v] = [1 - u, 1 - v];
        u = Math.round(u * 26) / 26;
        return [
          top[0] + (mast[0] - top[0]) * u + (clew[0] - top[0]) * v,
          top[1] + (mast[1] - top[1]) * u + (clew[1] - top[1]) * v,
          0,
          MOTION.float,
        ];
      };
      return [
        [0.12, sail([-0.03, 0.95], [-0.03, 0.02], [-0.5, 0.02])],
        [0.09, sail([0.05, 0.78], [0.05, 0.02], [0.42, 0.02])],
        [0.13, () => {
          const u = random() * 2 - 1;
          const plank = Math.floor(random() * 7) / 7;
          const width = (1 - u * u) * 0.17 * (1 - plank * 0.5);
          return [u * (0.62 - plank * 0.16), -0.06 - plank * 0.2, (random() < 0.5 ? 1 : -1) * width, MOTION.float];
        }],
        [0.66, water(-0.2)],
      ];
    }
  }
}

/** Passo primo que espalha as partes pelo buffer: com menos pontos, a forma só fica mais rala. */
const STRIDE = 7919;

/** Quatro valores por ponto: posição e tipo de movimento. */
export function buildShape(shape: Shape, count: number): Float32Array<ArrayBuffer> {
  const data = new Float32Array(count * 4);
  const parts = partsOf(shape, count, seeded(SHAPES.indexOf(shape) + 1));
  let done = 0;
  parts.forEach(([share, part], n) => {
    const size = n === parts.length - 1 ? count - done : Math.floor(count * share);
    for (let i = 0; i < size; i++, done++) data.set(part(i, size), ((done * STRIDE) % count) * 4);
  });
  return data;
}

/** Índice da última seção cujo topo já passou da linha. Antes da primeira, vale a primeira. */
export function activeScene(tops: number[], line: number): number {
  return Math.max(0, tops.findLastIndex((top) => top <= line));
}
