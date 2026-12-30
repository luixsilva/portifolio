import { describe, expect, it } from "vitest";

import { activeScene, buildShape, MOTION, SHAPES } from "@/lib/points/shapes";

describe.each(SHAPES)("forma %s", (shape) => {
  for (const count of [15_000, 34_000]) {
    const points = buildShape(shape, count);

    it(`preenche exatamente ${count} pontos dentro da cena`, () => {
      expect(points).toHaveLength(count * 4);
      const motions = new Set<number>(Object.values(MOTION));
      let farthest = 0;
      let empty = 0;
      for (let i = 0; i < points.length; i += 4) {
        const [x, y, z, motion] = points.subarray(i, i + 4);
        if (!motions.has(motion)) throw new Error(`movimento desconhecido: ${motion}`);
        if (x === 0 && y === 0 && z === 0) empty++;
        farthest = Math.max(farthest, Math.hypot(x, y, z));
      }
      expect(farthest).toBeGreaterThan(0.5);
      expect(farthest).toBeLessThan(3.5); // também falha com NaN
      expect(empty).toBeLessThan(count / 100);
    });
  }

  it("sai igual a cada construção", () => {
    expect(buildShape(shape, 500)).toEqual(buildShape(shape, 500));
  });

  it("continua reconhecível com só parte dos pontos", () => {
    const motionsOf = (data: Float32Array) => new Set(data.filter((_, i) => i % 4 === 3));
    const points = buildShape(shape, 15_000);
    expect(motionsOf(points.subarray(0, 9_000 * 4))).toEqual(motionsOf(points));
  });
});

describe("cena ativa", () => {
  const tops = [0, 800, 1600];

  it("é a última seção que passou da linha", () => {
    expect(activeScene(tops, 500)).toBe(0);
    expect(activeScene(tops, 800)).toBe(1);
    expect(activeScene(tops, 5000)).toBe(2);
  });

  it("antes da primeira seção, fica com ela", () => {
    expect(activeScene(tops, -10)).toBe(0);
  });
});
