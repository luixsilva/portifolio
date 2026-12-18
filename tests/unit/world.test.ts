import { describe, expect, it } from "vitest";

import {
  GOAL,
  START,
  WORLD,
  cameraFor,
  distance,
  isGoal,
  islandInReach,
  islands,
  nextUnvisited,
  resolveTarget,
  timeScaleAt,
  yearAt,
} from "@/lib/voyage/world";

const byId = (id: string) => islands.find((island) => island.id === id)!;

describe("ilhas", () => {
  it("são sete, sem sobreposição", () => {
    expect(islands).toHaveLength(7);
    for (const a of islands)
      for (const b of islands)
        if (a !== b) expect(distance(a.pos, b.pos)).toBeGreaterThan(a.radius + b.radius);
  });

  it("têm o cais em água livre", () => {
    for (const { dock } of islands)
      for (const island of islands)
        expect(distance(dock, island.pos)).toBeGreaterThan(island.radius + 22);
  });

  it("Escalados é a maior e Trajetória a mais distante", () => {
    expect(Math.max(...islands.map((i) => i.radius))).toBe(byId("escalados").radius);
    expect(Math.max(...islands.map((i) => distance(i.pos, START)))).toBe(
      distance(byId("trajetoria").pos, START),
    );
  });
});

it("clicar em terra leva ao cais da ilha", () => {
  const society = byId("society");
  expect(resolveTarget(society.pos)).toEqual({ target: society.dock, island: "society" });
});

it("clicar fora do mundo para na borda", () => {
  const { target, island } = resolveTarget({ x: -50, y: 9999 });
  expect(island).toBeNull();
  expect(target.x).toBeGreaterThan(0);
  expect(target.y).toBeLessThan(WORLD.height);
});

it("reconhece a ilha ao alcance só perto dela", () => {
  expect(islandInReach(byId("contato").dock)).toBe("contato");
  expect(islandInReach(START)).toBeNull();
});

it("o tempo desacelera e os anos avançam perto da Trajetória", () => {
  const { pos, dock, radius } = byId("trajetoria");
  const far = { x: pos.x - radius - 320, y: pos.y };
  expect(timeScaleAt(START)).toBe(1);
  expect(timeScaleAt(pos)).toBeCloseTo(0.35);
  expect(yearAt(START, 2026)).toBeNull();
  expect(yearAt(far, 2026)).toBe(2018);
  expect(yearAt(dock, 2026)).toBe(2026);
});

it("a bússola aponta para a não visitada mais próxima e termina em null", () => {
  expect(nextUnvisited(START, new Set())?.id).toBe("escalados");
  expect(nextUnvisited(START, new Set(["escalados"]))?.id).not.toBe("escalados");
  expect(nextUnvisited(START, new Set(islands.map((i) => i.id)))).toBeNull();
});

it.each([
  { width: 640, height: 1300 },
  { width: 1440, height: 900 },
  { width: 4000, height: 2000 },
])("a câmera mantém o barco visível em $width x $height", (view) => {
  for (const pos of [START, { x: 30, y: 30 }, { x: WORLD.width - 30, y: WORLD.height - 30 }]) {
    const camera = cameraFor(pos, view);
    expect(pos.x - camera.x).toBeGreaterThanOrEqual(0);
    expect(pos.x - camera.x).toBeLessThanOrEqual(view.width);
    expect(pos.y - camera.y).toBeGreaterThanOrEqual(0);
    expect(pos.y - camera.y).toBeLessThanOrEqual(view.height);
  }
});

it("reconhece o gol", () => {
  expect(isGoal(GOAL.pos)).toBe(true);
  expect(isGoal(START)).toBe(false);
});
