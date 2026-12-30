import { describe, expect, it } from "vitest";

import { type Boat, BALL_START, angleDifference, stepBall, stepBoat } from "@/lib/voyage/physics";
import { RED_LINE, START, WORLD, distance, islands, isGoal, resolveTarget } from "@/lib/voyage/world";

const boatAt = (x: number, y: number, heading = 0): Boat => ({
  pos: { x, y },
  vel: { x: 0, y: 0 },
  heading,
});
const DT = 1 / 60;
const idle = { throttle: 0, turn: 0, target: null };
const slip = (boat: Boat) =>
  Math.abs(angleDifference(Math.atan2(boat.vel.y, boat.vel.x), boat.heading));

function sail(boat: Boat, target: { x: number; y: number }, seconds: number) {
  for (let t = 0; t < seconds; t += DT) {
    if (distance(boat.pos, target) < 30) return { boat, arrived: true, t };
    boat = stepBoat(boat, { throttle: 0, turn: 0, target }, DT);
  }
  return { boat, arrived: false, t: seconds };
}

describe("stepBoat", () => {
  it("chega a um destino próximo em até 10 s e para ao soltar", () => {
    const result = sail(boatAt(900, 800), { x: 600, y: 600 }, 10);
    expect(result.arrived).toBe(true);
    let boat = result.boat;
    for (let i = 0; i < 180; i++) boat = stepBoat(boat, idle, DT);
    expect(Math.hypot(boat.vel.x, boat.vel.y)).toBeLessThan(5);
  });

  it("alcança todos os cais a partir do início em até 25 s", () => {
    for (const island of islands)
      expect(sail(boatAt(START.x, START.y), island.dock, 25).arrived, island.id).toBe(true);
  });

  it("alcança qualquer cais a partir de qualquer outro", () => {
    for (const from of islands)
      for (const to of islands)
        if (from !== to)
          expect(
            sail(boatAt(from.dock.x, from.dock.y, 1), to.dock, 25).arrived,
            `${from.id} para ${to.id}`,
          ).toBe(true);
  });

  it("derrapa ao virar em velocidade e volta a alinhar", () => {
    let boat = boatAt(120, 600);
    for (let i = 0; i < 50; i++) boat = stepBoat(boat, { ...idle, throttle: 1 }, DT);
    for (let i = 0; i < 20; i++) boat = stepBoat(boat, { ...idle, throttle: 1, turn: 1 }, DT);
    expect(slip(boat)).toBeGreaterThan(0.15);
    for (let i = 0; i < 90; i++) boat = stepBoat(boat, { ...idle, throttle: 1 }, DT);
    expect(slip(boat)).toBeLessThan(0.05);
  });

  it("não salta depois de muito tempo em segundo plano", () => {
    const boat = { ...boatAt(900, 800), vel: { x: 200, y: 0 } };
    expect(stepBoat(boat, idle, 120)).toEqual(stepBoat(boat, idle, 0.05));
  });

  it("nunca sai do mundo", () => {
    let boat = boatAt(100, 750, Math.PI);
    for (let i = 0; i < 600; i++) boat = stepBoat(boat, { ...idle, throttle: 1 }, DT);
    expect(boat.pos.x).toBeGreaterThan(0);
    expect(boat.pos.x).toBeLessThan(WORLD.width);
  });

  it("nunca termina em terra", () => {
    const island = islands[0];
    const boat = stepBoat(boatAt(island.pos.x, island.pos.y), idle, DT);
    expect(distance(boat.pos, island.pos)).toBeGreaterThanOrEqual(island.radius);
  });
});

describe("Red Line", () => {
  const { x, halfWidth, gate } = RED_LINE;
  const onLand = ({ pos }: Boat) => Math.abs(pos.x - x) < halfWidth && Math.abs(pos.y - gate.y) > gate.half;

  it("barra o barco fora da passagem", () => {
    for (const [start, heading] of [[x - 200, 0], [x + 100, Math.PI]]) {
      let boat = boatAt(start, 300, heading);
      for (let i = 0; i < 300; i++) boat = stepBoat(boat, { ...idle, throttle: 1 }, DT);
      expect(Math.sign(boat.pos.x - x)).toBe(Math.sign(start - x));
      expect(onLand(boat)).toBe(false);
    }
  });

  it("deixa passar pela Reverse Mountain em linha reta", () => {
    let boat = boatAt(x - 200, gate.y);
    for (let i = 0; i < 120; i++) boat = stepBoat(boat, { ...idle, throttle: 1 }, DT);
    expect(boat.pos.x).toBeGreaterThan(x + halfWidth);
  });

  it("nenhuma rota fica presa nem passa por cima da terra", () => {
    for (let fromX = 60; fromX < WORLD.width; fromX += 190)
      for (let fromY = 60; fromY < WORLD.height; fromY += 170)
        for (let toX = 50; toX < WORLD.width; toX += 230)
          for (let toY = 50; toY < WORLD.height; toY += 200) {
            const from = resolveTarget({ x: fromX, y: fromY }).target;
            const { target } = resolveTarget({ x: toX, y: toY });
            if (islands.some((i) => distance(target, i.pos) < i.radius + 50)) continue;
            let boat = boatAt(from.x, from.y, fromX);
            let arrived = false;
            for (let t = 0; t < 25 && !arrived; t += DT) {
              boat = stepBoat(boat, { ...idle, target }, DT);
              if (onLand(boat)) throw new Error(`em terra: ${JSON.stringify({ from, target })}`);
              arrived = distance(boat.pos, target) < 30;
            }
            if (!arrived) throw new Error(`presa: ${JSON.stringify({ from, target, boat })}`);
          }
  });
});

describe("stepBall", () => {
  it("volta ao início quando bate na Red Line", () => {
    const ball = { pos: { x: RED_LINE.x, y: 300 }, vel: { x: -50, y: 0 } };
    expect(stepBall(ball, boatAt(START.x, START.y), DT).pos).toEqual(BALL_START);
  });

  it("fica parada sem contato", () => {
    const ball = { pos: BALL_START, vel: { x: 0, y: 0 } };
    expect(stepBall(ball, boatAt(START.x, START.y), DT)).toEqual(ball);
  });

  it("entra no gol quando o barco a empurra na direção dele", () => {
    let ball = { pos: BALL_START, vel: { x: 0, y: 0 } };
    const boat = { ...boatAt(BALL_START.x - 8, BALL_START.y + 25), vel: { x: 40, y: -200 } };
    let scored = false;
    for (let i = 0; i < 600 && !scored; i++) {
      ball = stepBall(ball, i === 0 ? boat : boatAt(60, 60), DT);
      scored = isGoal(ball.pos);
    }
    expect(scored).toBe(true);
  });

  it("é tocada pela proa do barco desenhado", () => {
    const boat = { ...boatAt(BALL_START.x, BALL_START.y + 44), vel: { x: 0, y: -200 } };
    expect(stepBall({ pos: BALL_START, vel: { x: 0, y: 0 } }, boat, DT).vel.y).toBeLessThan(0);
  });

  it("perdoa uma batida de raspão na direção geral do gol", () => {
    const boat = { ...boatAt(BALL_START.x + 16, BALL_START.y + 29), vel: { x: 40, y: -200 } };
    let ball = stepBall({ pos: BALL_START, vel: { x: 0, y: 0 } }, boat, DT);
    let scored = false;
    for (let i = 0; i < 600 && !scored; i++) {
      ball = stepBall(ball, boatAt(60, 60), DT);
      scored = isGoal(ball.pos);
    }
    expect(scored).toBe(true);
  });

  it("volta ao início quando encalha na borda", () => {
    const ball = { pos: { x: 5, y: 700 }, vel: { x: -50, y: 0 } };
    expect(stepBall(ball, boatAt(START.x, START.y), DT).pos).toEqual(BALL_START);
  });
});
