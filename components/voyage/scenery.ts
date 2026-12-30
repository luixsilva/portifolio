import type { IslandId } from "@/data/portfolio";
import type { Ball, Boat } from "@/lib/voyage/physics";
import { nextWaypoint } from "@/lib/voyage/physics";
import {
  GOAL, GRAND_LINE, type Island, RED_LINE, type Size, type Vec, WORLD, distance, islands,
} from "@/lib/voyage/world";

import type { Water } from "./WaterContext";

const INK = "#062b40";
const FULL = Math.PI * 2;

const TOKENS = ["sea", "shoal", "shoal-2", "contour", "sand", "chalk", "ink"] as const;
export type Palette = Record<(typeof TOKENS)[number], string> & { font: string };

export function readPalette(element: Element): Palette {
  const style = getComputedStyle(element);
  const colors = Object.fromEntries(
    TOKENS.map((token) => [token, style.getPropertyValue(`--${token}`).trim()]),
  ) as Record<(typeof TOKENS)[number], string>;
  return { ...colors, font: style.fontFamily };
}

export type TrailPoint = Vec & { heading: number; life: number };

export type Scene = {
  view: Size;
  scale: number;
  camera: Vec;
  boat: Boat;
  boatScale: number;
  ball: Ball;
  trail: TrailPoint[];
  target: Vec | null;
  visited: ReadonlySet<IslandId>;
  /** 0 a 1: quanto cada ilha já foi desenhada. */
  reveal: Record<IslandId, number>;
  year: number | null;
  water: { kind: Water; since: number } | null;
  /** Área do título, em pixels da tela, onde não entram números de profundidade. */
  quiet: Size | null;
  /** Em telas estreitas o título fica sobre a Red Line: acima de `bottom` ela só aparece quando o barco parte. */
  veil: { bottom: number; opacity: number } | null;
  intro: number;
  now: number;
  still: boolean;
  palette: Palette;
};

type Ctx = CanvasRenderingContext2D;

const LAND: Record<IslandId, { ground: string; mark: string }> = {
  escalados: { ground: "#ffb52e", mark: INK },
  society: { ground: "#2f9e57", mark: "#fff" },
  "drive-pro": { ground: "#e8449f", mark: "#fff" },
  estudos: { ground: "#7a5fe0", mark: "#fff" },
  experiencia: { ground: "#f2703a", mark: INK },
  trajetoria: { ground: "#0b1b3a", mark: "#ffe7a3" },
  contato: { ground: "#e63950", mark: "#fff" },
  tesouro: { ground: "#3fa66b", mark: INK },
};

const COASTS = new Map(
  islands.map((island, n) => [
    island.id,
    Array.from({ length: 40 }, (_, k) => {
      const angle = (k / 40) * FULL;
      const reach =
        0.88 +
        0.07 * Math.sin(angle * 3 + n * 2) +
        0.05 * Math.sin(angle * 5 + n) +
        0.03 * Math.sin(angle * 9 + n * 3);
      return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach };
    }),
  ]),
);

const ROSES = [
  { x: 805, y: 1140, radius: 105 },
  { x: 1640, y: 130, radius: 70 },
];
const GUIDING_STAR = { x: 880, y: 585 };

/** Nomes de mar: itálicos, como os números de profundidade. */
const SEA_NAMES = [
  { text: "Grand Line", x: 540, y: 770, size: 46 },
  { text: "Grand Line", x: 1690, y: 742, size: 46 },
  { text: "Calm Belt", x: 640, y: 635, size: 24 },
  { text: "Calm Belt", x: 700, y: 907, size: 24 },
  { text: "Calm Belt", x: 1690, y: 632, size: 24 },
  { text: "Calm Belt", x: 1700, y: 907, size: 24 },
];
const nearSeaName = ({ x, y }: Vec) =>
  SEA_NAMES.some((name) => Math.abs(x - name.x) < name.size * 3.4 && Math.abs(y - name.y) < name.size);

/** As duas metades da Red Line, com a costa recortada; a passagem fica entre elas. */
const RED_LINE_HALVES = [
  { from: -120, to: RED_LINE.gate.y - RED_LINE.gate.half },
  { from: RED_LINE.gate.y + RED_LINE.gate.half, to: WORLD.height + 120 },
].map(({ from, to }) => {
  const steps = 24;
  const coastline = (side: number) =>
    Array.from({ length: steps + 1 }, (_, n) => {
      const y = from + ((to - from) * n) / steps;
      const ragged = 5 * Math.sin(y / 23 + side) + 4 * Math.sin(y / 9 + side * 2);
      return { x: RED_LINE.x + side * (RED_LINE.halfWidth - 6 + ragged), y };
    });
  return [...coastline(-1), ...coastline(1).reverse()];
});

const SOUNDINGS = Array.from({ length: 150 }, (_, n) => ({
  x: (n * 397 + 120) % WORLD.width,
  y: (n * 241 + n * n * 7) % WORLD.height,
  depth: 8 + ((n * 37) % 64),
})).filter(
  (point) =>
    islands.every(({ pos, radius }) => distance(point, pos) > radius * 1.6) &&
    ROSES.every((rose) => distance(point, rose) > rose.radius + 20) &&
    distance(point, GUIDING_STAR) > 95 &&
    !nearSeaName(point) &&
    Math.abs(point.x - RED_LINE.x) > RED_LINE.halfWidth + 25 &&
    Math.abs(Math.abs(point.y - GRAND_LINE.y) - GRAND_LINE.half) > 14,
);

function coast(ctx: Ctx, { id, pos, radius }: Island, factor: number) {
  ctx.beginPath();
  for (const point of COASTS.get(id)!)
    ctx.lineTo(pos.x + point.x * radius * factor, pos.y + point.y * radius * factor);
  ctx.closePath();
}

const BARS = [0.3, 0.55, 0.8, 0.5, 0.95, 0.7, 1, 0.6, 0.85, 0.45, 0.65, 0.3];

const ART: Record<IslandId, (ctx: Ctx, time: number, still: boolean) => void> = {
  escalados(ctx, time, still) {
    BARS.forEach((level, n) => {
      const pulse = still ? 1 : 0.86 + 0.14 * Math.sin(time / 420 + n * 1.3);
      const height = level * pulse * 170;
      ctx.fillRect(-126 + n * 21.5, -height / 2, 12, height);
    });
  },
  society(ctx) {
    ctx.lineWidth = 3.5;
    ctx.strokeRect(-92, -58, 184, 116);
    ctx.beginPath();
    ctx.moveTo(0, -58);
    ctx.lineTo(0, 58);
    ctx.moveTo(24, 0);
    ctx.arc(0, 0, 24, 0, FULL);
    ctx.stroke();
    ctx.strokeRect(-92, -30, 30, 60);
    ctx.strokeRect(62, -30, 30, 60);
  },
  "drive-pro"(ctx) {
    ctx.clip();
    ctx.rotate(-0.28);
    for (let n = -3; n < 4; n++) {
      ctx.lineWidth = n % 2 ? 3 : 8;
      ctx.beginPath();
      ctx.moveTo(n * 42, -160);
      ctx.lineTo(n * 42, 160);
      ctx.moveTo(-160, n * 38);
      ctx.lineTo(160, n * 38);
      ctx.stroke();
    }
  },
  estudos(ctx) {
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-22, 2, 32, 0, FULL);
    ctx.moveTo(-22, -18);
    ctx.lineTo(-22, 2);
    ctx.lineTo(-8, 10);
    ctx.stroke();
    ctx.font = "800 50px Arial, sans-serif";
    ctx.fillText("?", 36, 4);
  },
  experiencia(ctx) {
    for (const [x, y] of [[-60, -40], [-60, 0], [-14, -40], [-14, 0], [32, -40]])
      ctx.fillRect(x, y, 36, 28);
    ctx.fillStyle = "#8a4b2a";
    for (const y of [-50, -10, 30]) ctx.fillRect(85, y, 62, 14);
  },
  trajetoria(ctx) {
    ctx.lineWidth = 3;
    [16, 32, 48, 64, 80].forEach((radius, n) => {
      ctx.beginPath();
      ctx.arc(0, 0, radius, n, n + 5.3);
      ctx.stroke();
    });
  },
  tesouro(ctx) {
    // O X, o baú aberto e o chapéu de palha.
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.strokeStyle = "#d4264a";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-40, 14);
    ctx.lineTo(-24, 30);
    ctx.moveTo(-24, 14);
    ctx.lineTo(-40, 30);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    const box = (color: string, x: number, y: number, width: number, height: number, radius: number | number[] = 0) => {
      ctx.beginPath();
      ctx.roundRect(x, y, width, height, radius);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.stroke();
    };
    box("#8a4b2a", -16, -20, 56, 22, [10, 10, 0, 0]);
    ctx.fillStyle = "#ffcf3f";
    ctx.beginPath();
    for (const [x, y, radius] of [[-4, 2, 9], [12, -3, 11], [28, 2, 9]]) {
      ctx.moveTo(x + radius, y);
      ctx.arc(x, y, radius, 0, FULL);
    }
    ctx.fill();
    box("#a8602f", -16, 4, 56, 26);
    box("#ffcf3f", 7, 4, 10, 12);
    ctx.fillStyle = "#f4c95d";
    ctx.beginPath();
    ctx.ellipse(-14, -24, 25, 7, -0.2, 0, FULL);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-15, -27, 14, 14, -0.2, Math.PI, FULL);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#d4264a";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-26, -27);
    ctx.lineTo(-3, -31);
    ctx.stroke();
  },
  contato(ctx, time, still) {
    const beam = still ? -0.5 : time / 2600;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, FULL);
    ctx.fill();
    ctx.fillStyle = "#ffb52e";
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, FULL);
    ctx.fill();
    ctx.globalAlpha *= 0.45;
    ctx.fillStyle = "#fff3b8";
    for (const side of [0, Math.PI]) {
      ctx.beginPath();
      ctx.arc(0, 0, 250, beam + side - 0.14, beam + side + 0.14);
      ctx.arc(0, 0, 30, beam + side + 0.14, beam + side - 0.14, true);
      ctx.fill();
    }
  },
};

const underTitle = ({ quiet, camera, scale }: Scene, { x, y }: Vec) =>
  quiet !== null && (x - camera.x) * scale < quiet.width && (y - camera.y) * scale < quiet.height;

/** Faixa da Grand Line, com os Calm Belts nas margens. */
function drawGrandLine(ctx: Ctx, { palette, intro }: Scene) {
  const { y, half } = GRAND_LINE;
  const reach = WORLD.width * (1 - (1 - intro) ** 3);
  ctx.save();
  ctx.fillStyle = palette.contour;
  ctx.globalAlpha = 0.2;
  ctx.fillRect(0, y - half, reach, half * 2);
  ctx.globalAlpha = 0.75;
  ctx.strokeStyle = palette.chalk;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([22, 12]);
  ctx.beginPath();
  for (const side of [-1, 1]) {
    ctx.moveTo(0, y + side * half);
    ctx.lineTo(reach, y + side * half);
  }
  ctx.stroke();
  ctx.restore();
}

function drawSeaNames(ctx: Ctx, scene: Scene) {
  ctx.fillStyle = scene.palette.ink;
  for (const { text, x, y, size } of SEA_NAMES) {
    if (underTitle(scene, { x: x - size * 2.6, y: y - size })) continue;
    ctx.font = `italic 500 ${size}px ${scene.palette.font}`;
    ctx.fillText(text, x, y);
  }
}

function paintRedLine(ctx: Ctx, { palette, veil }: Scene) {
  ctx.lineJoin = "round";
  for (const half of RED_LINE_HALVES) {
    ctx.beginPath();
    for (const { x, y } of half) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.strokeStyle = palette.sand;
    ctx.lineWidth = 12;
    ctx.stroke();
    ctx.fillStyle = "#a63a28";
    ctx.fill();
  }
  // Os picos crescem em direção à passagem.
  const { gate } = RED_LINE;
  for (const side of [-1, 1])
    for (const [offset, height] of [[18, 48], [70, 38]]) {
      const base = gate.y + side * (gate.half + offset) + (side > 0 ? 42 : 6);
      for (const [x, tall] of [[-16, 0.8], [14, 1]]) {
        const peak = base - height * tall;
        ctx.beginPath();
        ctx.moveTo(RED_LINE.x + x - 19, base);
        ctx.lineTo(RED_LINE.x + x, peak);
        ctx.lineTo(RED_LINE.x + x + 19, base);
        ctx.closePath();
        ctx.fillStyle = "#6f2115";
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(RED_LINE.x + x - 6, peak + 13);
        ctx.lineTo(RED_LINE.x + x, peak);
        ctx.lineTo(RED_LINE.x + x + 6, peak + 13);
        ctx.closePath();
        ctx.fillStyle = "#fff";
        ctx.fill();
      }
    }
  ctx.fillStyle = "#fff";
  for (const [text, y, size] of [
    ["Red Line", 180, 34],
    ["Reverse Mountain", 500, 24],
    ["Red Line", 1130, 34],
  ] as const) {
    if (veil && text === "Reverse Mountain") continue; // o nome sairia cortado
    ctx.save();
    ctx.translate(RED_LINE.x, y);
    ctx.rotate(-Math.PI / 2);
    ctx.font = `800 ${size}px ${palette.font}`;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }
}

function drawRedLine(ctx: Ctx, scene: Scene) {
  const { camera, scale, view, veil } = scene;
  const top = camera.y;
  const bottom = camera.y + view.height / scale;
  const slices = [[top, bottom, 1]];
  if (veil) {
    // Sob o título ela some; logo abaixo, surge aos poucos, como névoa.
    const steps = 12;
    const mist = 6 / scale;
    const split = top + veil.bottom / scale;
    slices[0][0] = split + steps * mist;
    slices.push([top, split, veil.opacity]);
    for (let n = 0; n < steps; n++)
      slices.push([split + n * mist, split + (n + 1) * mist, Math.max(veil.opacity, (n + 1) / (steps + 1))]);
  }
  for (const [from, to, alpha] of slices) {
    if (alpha === 0) continue;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.rect(camera.x, from, view.width / scale, to - from);
    ctx.clip();
    paintRedLine(ctx, scene);
    ctx.restore();
  }
}

function drawChart(ctx: Ctx, scene: Scene) {
  const { palette, intro } = scene;
  const drawn = 1 - (1 - intro) ** 3;
  ctx.strokeStyle = palette.contour;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.32;
  ctx.beginPath();
  for (let x = 0; x <= WORLD.width; x += 300) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, WORLD.height * drawn);
  }
  for (let y = 0; y <= WORLD.height; y += 300) {
    ctx.moveTo(0, y);
    ctx.lineTo(WORLD.width * drawn, y);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.strokeStyle = palette.ink;
  ctx.lineWidth = 6;
  ctx.setLineDash([60, 60]);
  ctx.strokeRect(0, 0, WORLD.width, WORLD.height);
  ctx.setLineDash([]);

  drawGrandLine(ctx, scene);

  ctx.strokeStyle = palette.contour;
  ctx.lineWidth = 0.8;
  for (const [reach, fill] of [[0.85, palette["shoal-2"]], [0.42, palette.shoal]] as const)
    for (const island of islands) {
      coast(ctx, island, 1 + reach * drawn);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.stroke();
    }

  ctx.fillStyle = palette.contour;
  ctx.font = `italic 400 15px ${palette.font}`;
  for (const point of SOUNDINGS)
    if (!underTitle(scene, point)) ctx.fillText(String(point.depth), point.x, point.y);
}

function drawRose(ctx: Ctx, { x, y, radius }: (typeof ROSES)[number], color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineWidth = 1.6;
  for (const ring of [radius, radius * 0.8]) {
    ctx.beginPath();
    ctx.arc(0, 0, ring, 0, FULL);
    ctx.stroke();
  }
  for (let n = 1; n <= 72; n++) {
    ctx.rotate(FULL / 72);
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.lineTo(0, -radius * (n % 9 === 0 ? 0.8 : 0.93));
    ctx.stroke();
  }
  for (let n = 0; n < 4; n++) {
    for (const side of [1, -1]) {
      ctx.beginPath();
      ctx.moveTo(0, -radius * 0.76);
      ctx.lineTo(side * radius * 0.09, 0);
      if (side === 1) {
        ctx.lineTo(0, 0);
        ctx.fill();
      } else ctx.stroke();
    }
    ctx.rotate(Math.PI / 2);
  }
  ctx.restore();
}

function drawStar(ctx: Ctx, color: string) {
  ctx.save();
  ctx.translate(GUIDING_STAR.x, GUIDING_STAR.y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.quadraticCurveTo(3, -3, 26, 0);
  ctx.quadraticCurveTo(3, 3, 0, 78);
  ctx.quadraticCurveTo(-3, 3, -26, 0);
  ctx.quadraticCurveTo(-3, -3, 0, -44);
  ctx.fill();
  ctx.restore();
}

function drawFlag(ctx: Ctx, { pos, radius }: Island) {
  const x = pos.x + radius * 0.78;
  const y = pos.y + radius * 0.12;
  ctx.strokeStyle = INK;
  ctx.fillStyle = "#fff";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 64);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 64);
  ctx.lineTo(x + 42, y - 50);
  ctx.lineTo(x, y - 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawIsland(ctx: Ctx, island: Island, { palette, reveal, visited, now, still }: Scene) {
  const shown = reveal[island.id];
  if (shown < 1) {
    coast(ctx, island, 1);
    ctx.setLineDash([7, 7]);
    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (shown === 0) return;
  const { ground, mark } = LAND[island.id];
  const grown = 0.72 + 0.28 * (1 - (1 - shown) ** 3);
  ctx.save();
  ctx.globalAlpha = shown;
  coast(ctx, island, grown * 1.1);
  ctx.fillStyle = palette.sand;
  ctx.fill();
  coast(ctx, island, grown);
  ctx.fillStyle = ground;
  ctx.fill();
  ctx.save();
  ctx.translate(island.pos.x, island.pos.y);
  ctx.fillStyle = ctx.strokeStyle = mark;
  ART[island.id](ctx, now, still);
  ctx.restore();
  if (visited.has(island.id)) drawFlag(ctx, island);
  ctx.restore();
}

function drawGoal(ctx: Ctx, color: string) {
  const { pos, width, height } = GOAL;
  const left = pos.x - 8;
  const top = pos.y - height / 2;
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.strokeRect(left, top, width, height);
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let y = 12; y < height; y += 12) {
    ctx.moveTo(left, top + y);
    ctx.lineTo(left + width, top + y);
  }
  ctx.stroke();
}

function drawWater(ctx: Ctx, { water, now, palette, still }: Scene) {
  if (!water) return;
  const island = islands.find(({ id }) => id === "contato")!;
  const time = still ? 1 : (now - water.since) / 1000;
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = palette.chalk;
  if (water.kind === "ondas") {
    ctx.lineWidth = 4;
    for (let n = 0; n < 7; n++) {
      const reach = (time * 110 + n * 70) % 490;
      ctx.globalAlpha = 1 - reach / 490;
      coast(ctx, island, 1.05 + reach / island.radius);
      ctx.stroke();
    }
  } else if (water.kind === "brilho") {
    for (let n = 0; n < 70; n++) {
      const angle = n * 2.4 + time * 0.15;
      const reach = island.radius * 1.15 + n * 4;
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 3 + n);
      ctx.beginPath();
      ctx.arc(island.pos.x + Math.cos(angle) * reach, island.pos.y + Math.sin(angle) * reach, 3 + (n % 4), 0, FULL);
      ctx.fill();
    }
  } else {
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 2;
    for (const reach of [1.25, 1.6, 2]) {
      coast(ctx, island, reach + 0.03 * Math.sin(time + reach));
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawTrail(ctx: Ctx, trail: TrailPoint[]) {
  const edge = ({ x, y, heading, life }: TrailPoint, side: number) => {
    const spread = (7 + (1 - life) * 26) * side;
    return [x - Math.sin(heading) * spread, y + Math.cos(heading) * spread] as const;
  };
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 3;
  for (const side of [-1, 1])
    for (let n = 1; n < trail.length; n++) {
      ctx.globalAlpha = trail[n].life * 0.9;
      ctx.beginPath();
      ctx.moveTo(...edge(trail[n - 1], side));
      ctx.lineTo(...edge(trail[n], side));
      ctx.stroke();
    }
  ctx.globalAlpha = 1;
}

function drawRoute(ctx: Ctx, { target, boat, palette }: Scene) {
  if (!target) return;
  ctx.strokeStyle = palette.chalk;
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 9]);
  ctx.beginPath();
  ctx.moveTo(boat.pos.x, boat.pos.y);
  // Um trecho por desvio: ilhas no caminho e a passagem da Red Line.
  let from = boat.pos;
  for (let leg = 0; leg < 8 && from !== target; leg++) {
    from = nextWaypoint(from, target).point;
    ctx.lineTo(from.x, from.y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(target.x, target.y, 10, 0, FULL);
  ctx.stroke();
}

function drawBall(ctx: Ctx, { pos }: Ball) {
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.rotate(pos.x / 30);
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, FULL);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#000";
  ctx.beginPath();
  for (let n = 0; n < 5; n++) ctx.lineTo(Math.cos((n * FULL) / 5) * 6, Math.sin((n * FULL) / 5) * 6);
  ctx.fill();
  ctx.restore();
}

function drawBoat(ctx: Ctx, { pos, heading }: Boat, scale: number) {
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.rotate(heading);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(34, 0);
  ctx.quadraticCurveTo(14, -15, -24, -11);
  ctx.lineTo(-24, 11);
  ctx.quadraticCurveTo(14, 15, 34, 0);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#d4264a";
  for (const [x, half, belly] of [[9, 24, 15], [-6, 17, 12]]) {
    ctx.beginPath();
    ctx.moveTo(x, -half);
    ctx.quadraticCurveTo(x + belly, 0, x, half);
    ctx.quadraticCurveTo(x + 4, 0, x, -half);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSea(ctx: Ctx, scene: Scene) {
  const { view, scale, camera, palette, year } = scene;
  ctx.save();
  ctx.fillStyle = palette.sea;
  ctx.fillRect(0, 0, view.width, view.height);
  ctx.scale(scale, scale);
  ctx.translate(-camera.x, -camera.y);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  drawChart(ctx, scene);
  drawSeaNames(ctx, scene);
  drawRedLine(ctx, scene);
  for (const rose of ROSES) drawRose(ctx, rose, palette.chalk);
  drawStar(ctx, palette.chalk);
  for (const island of islands) drawIsland(ctx, island, scene);
  drawGoal(ctx, palette.ink);
  if (year !== null) {
    const { pos } = islands.find(({ id }) => id === "trajetoria")!;
    ctx.fillStyle = palette.chalk;
    ctx.font = `italic 800 74px ${palette.font}`;
    ctx.fillText(String(year), pos.x - 230, pos.y - 40);
  }
  drawWater(ctx, scene);
  drawRoute(ctx, scene);
  drawTrail(ctx, scene.trail);
  drawBall(ctx, scene.ball);
  drawBoat(ctx, scene.boat, scene.boatScale);
  ctx.restore();
}
