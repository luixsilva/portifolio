import type { IslandId } from "@/data/portfolio";

export type Vec = { x: number; y: number };
export type Size = { width: number; height: number };
export type Island = {
  id: IslandId;
  name: string;
  pos: Vec;
  radius: number;
  /** Ponto em água livre onde o barco aporta. */
  dock: Vec;
};

export const WORLD = { width: 2400, height: 1500 };
export const START: Vec = { x: 900, y: 800 };
export const GOAL = { pos: { x: 1672, y: 430 }, width: 30, height: 72 };

/** Metade da largura do barco: distância mínima entre o centro dele e a terra. */
export const SHORE = 22;

/** Continente que corta o mapa de norte a sul. Só se atravessa pela Reverse Mountain. */
export const RED_LINE = { x: 1020, halfWidth: 40, gate: { y: 770, half: 62 } };
/** Rota que dá a volta no mundo e cruza a Red Line na passagem. */
export const GRAND_LINE = { y: RED_LINE.gate.y, half: 105 };

const EDGE = 40;
const CAMERA_MARGIN = 90;
const FIRST_YEAR = 2018;

export const distance = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

const island = (id: IslandId, name: string, x: number, y: number, radius: number): Island => ({
  id,
  name,
  pos: { x, y },
  radius,
  dock: { x: x + (x > 1200 ? -0.5 : 0.5) * radius, y: y + radius + 48 },
});

export const islands: Island[] = [
  island("escalados", "Escalados", 1330, 640, 185),
  island("society", "Society SaaS", 1860, 400, 150),
  island("drive-pro", "Drive Pro", 1440, 1150, 130),
  island("estudos", "Projetos de estudo", 1930, 850, 85),
  island("experiencia", "Experiência", 500, 1070, 115),
  island("trajetoria", "Trajetória", 2160, 1260, 105),
  island("contato", "Contato", 400, 290, 95),
  island("tesouro", "Laugh Tale", 2230, 770, 60),
];

const journeyIsland = islands.find(({ id }) => id === "trajetoria")!;
const shoreDistance = (pos: Vec, { pos: center, radius }: Island) =>
  distance(pos, center) - radius;

export function resolveTarget(point: Vec): { target: Vec; island: IslandId | null } {
  const hit = islands.find((item) => shoreDistance(point, item) <= 0);
  if (hit) return { target: hit.dock, island: hit.id };
  const side = point.x < RED_LINE.x ? -1 : 1;
  const water = RED_LINE.halfWidth + SHORE + 12;
  const x =
    Math.abs(point.x - RED_LINE.x) < water ? RED_LINE.x + side * water : point.x;
  return {
    target: {
      x: clamp(x, EDGE, WORLD.width - EDGE),
      y: clamp(point.y, EDGE, WORLD.height - EDGE),
    },
    island: null,
  };
}

export function islandInReach(pos: Vec): IslandId | null {
  return islands.find((item) => shoreDistance(pos, item) < 75)?.id ?? null;
}

/** 1 em mar aberto, 0,35 no centro da Trajetória. */
export function timeScaleAt(pos: Vec): number {
  return 1 - 0.65 * clamp(1 - shoreDistance(pos, journeyIsland) / 260, 0, 1);
}

/** Ano mostrado na água perto da Trajetória, ou null fora da zona. */
export function yearAt(pos: Vec, currentYear: number): number | null {
  const shore = shoreDistance(pos, journeyIsland);
  if (shore > 330) return null;
  const progress = clamp(1 - (shore - 60) / 260, 0, 1);
  return Math.round(FIRST_YEAR + progress * (currentYear - FIRST_YEAR));
}

/** A não visitada mais próxima; o tesouro fica para o fim. */
export function nextUnvisited(pos: Vec, visited: ReadonlySet<IslandId>): Island | null {
  const remaining = islands.filter(({ id }) => !visited.has(id));
  const others = remaining.filter(({ id }) => id !== "tesouro");
  return (others.length ? others : remaining)
    .reduce<Island | null>(
      (best, item) =>
        !best || distance(pos, item.pos) < distance(pos, best.pos) ? item : best,
      null,
    );
}

/** Canto superior esquerdo da área visível, em unidades do mundo. */
export function cameraFor(pos: Vec, view: Size): Vec {
  const axis = (center: number, visible: number, total: number) => {
    if (visible >= total + CAMERA_MARGIN * 2) return (total - visible) / 2;
    return clamp(center - visible / 2, -CAMERA_MARGIN, total - visible + CAMERA_MARGIN);
  };
  return {
    x: axis(pos.x, view.width, WORLD.width),
    y: axis(pos.y, view.height, WORLD.height),
  };
}

export const isGoal = (ball: Vec) => distance(ball, GOAL.pos) < 48;
