import { GOAL, RED_LINE, SHORE, type Vec, WORLD, clamp, distance, islands } from "./world";

export type Boat = { pos: Vec; vel: Vec; heading: number };
export type Ball = { pos: Vec; vel: Vec };
export type Input = { throttle: number; turn: number; target: Vec | null };

export const BALL_START: Vec = { x: 1560, y: 820 };

const MAX_STEP = 0.05;
const THRUST = 620;
const TURN_RATE = 2.7;
const FORWARD_DRAG = 1.9;
const SIDE_DRAG = 3.1; // baixo o bastante para derrapar
const CONTACT = 46; // proa do barco mais parte da bola

export const angleDifference = (a: number, b: number) =>
  Math.atan2(Math.sin(a - b), Math.cos(a - b));

/** Para onde rumar agora: o destino, ou a passagem se ele estiver do outro lado da Red Line. */
function throughRedLine(pos: Vec, target: Vec): Vec {
  const { x, halfWidth, gate } = RED_LINE;
  const from = Math.sign(pos.x - x);
  const to = Math.sign(target.x - x);
  const inside = Math.abs(pos.x - x) < halfWidth + SHORE;
  if (from === to && !inside) return target;
  const aligned = inside || Math.abs(pos.y - gate.y) < 26;
  return { x: x + (aligned ? to : from) * (halfWidth + 60), y: gate.y };
}

/** Próximo ponto da rota: o destino, a passagem da Red Line ou um desvio de ilha. */
export function nextWaypoint(pos: Vec, destination: Vec): { point: Vec; detour: boolean } {
  const target = throughRedLine(pos, destination);
  const dx = target.x - pos.x;
  const dy = target.y - pos.y;
  const length = Math.hypot(dx, dy) || 1;
  let nearest = 1;
  let result = { point: target, detour: target !== destination };
  for (const island of islands) {
    const along =
      ((island.pos.x - pos.x) * dx + (island.pos.y - pos.y) * dy) / (length * length);
    if (along <= 0 || along >= nearest) continue;
    const closest = { x: pos.x + dx * along, y: pos.y + dy * along };
    const gap = distance(closest, island.pos);
    if (gap >= island.radius + 28) continue;
    const side =
      gap > 1
        ? { x: (closest.x - island.pos.x) / gap, y: (closest.y - island.pos.y) / gap }
        : { x: -dy / length, y: dx / length };
    nearest = along;
    result = {
      point: {
        x: island.pos.x + side.x * (island.radius + 75),
        y: island.pos.y + side.y * (island.radius + 75),
      },
      detour: true,
    };
  }
  return result;
}

function steer(boat: Boat, { throttle, turn, target }: Input) {
  if (!target) return { throttle, turn: turn * TURN_RATE };
  const { point, detour } = nextWaypoint(boat.pos, target);
  const angle = angleDifference(
    Math.atan2(point.y - boat.pos.y, point.x - boat.pos.x),
    boat.heading,
  );
  const approach = detour ? 1 : clamp(distance(boat.pos, point) / 170, 0.16, 1);
  return {
    throttle: Math.max(0.12, Math.cos(angle)) * approach,
    turn: clamp(angle * 4, -3.4, 3.4),
  };
}

export function stepBoat(boat: Boat, input: Input, dt: number, timeScale = 1): Boat {
  const step = Math.min(dt, MAX_STEP) * timeScale;
  const { throttle, turn } = steer(boat, input);
  const heading = boat.heading + turn * step;
  const cos = Math.cos(heading);
  const sin = Math.sin(heading);

  const vx = boat.vel.x + cos * throttle * THRUST * step;
  const vy = boat.vel.y + sin * throttle * THRUST * step;
  const forward = (vx * cos + vy * sin) * Math.exp(-FORWARD_DRAG * step);
  const side = (vy * cos - vx * sin) * Math.exp(-SIDE_DRAG * step);
  const vel = { x: cos * forward - sin * side, y: sin * forward + cos * side };
  const pos = {
    x: clamp(boat.pos.x + vel.x * step, 30, WORLD.width - 30),
    y: clamp(boat.pos.y + vel.y * step, 30, WORLD.height - 30),
  };

  for (const island of islands) {
    const gap = distance(pos, island.pos);
    const limit = island.radius + SHORE;
    if (gap >= limit) continue;
    const out =
      gap > 0
        ? { x: (pos.x - island.pos.x) / gap, y: (pos.y - island.pos.y) / gap }
        : { x: 0, y: 1 };
    pos.x = island.pos.x + out.x * limit;
    pos.y = island.pos.y + out.y * limit;
    const inward = vel.x * out.x + vel.y * out.y;
    if (inward < 0) {
      vel.x -= inward * out.x;
      vel.y -= inward * out.y;
    }
  }
  keepOffRedLine(pos, vel);
  return { pos, vel, heading };
}

/** Empurra para a água mais próxima quem encostou na Red Line fora da passagem. */
function keepOffRedLine(pos: Vec, vel: Vec) {
  const { x, halfWidth, gate } = RED_LINE;
  const dx = pos.x - x;
  const dy = pos.y - gate.y;
  const intoCoast = halfWidth + SHORE - Math.abs(dx);
  const intoBank = Math.abs(dy) - (gate.half - SHORE);
  if (intoCoast <= 0 || intoBank <= 0) return;
  if (intoBank < intoCoast) {
    pos.y -= Math.sign(dy) * intoBank;
    if (vel.y * dy > 0) vel.y = 0;
  } else {
    pos.x += (dx < 0 ? -1 : 1) * intoCoast;
    if (vel.x * dx < 0) vel.x = 0;
  }
}

export function stepBall(ball: Ball, boat: Boat, dt: number): Ball {
  const step = Math.min(dt, MAX_STEP);
  let { vel } = ball;
  const gap = distance(ball.pos, boat.pos);
  if (gap < CONTACT) {
    const angle = Math.atan2(ball.pos.y - boat.pos.y, ball.pos.x - boat.pos.x);
    const toGoal = Math.atan2(GOAL.pos.y - ball.pos.y, GOAL.pos.x - ball.pos.x);
    const aimed = Math.abs(angleDifference(angle, toGoal)) < 0.9;
    const push = Math.max(160, Math.hypot(boat.vel.x, boat.vel.y) * 1.5);
    // Chute na direção do gol ganha uma ajuda para chegar até ele.
    const speed = aimed ? Math.max(push, distance(ball.pos, GOAL.pos) * 1.15) : push;
    const direction = aimed ? toGoal : angle;
    vel = { x: Math.cos(direction) * speed, y: Math.sin(direction) * speed };
  }
  const pos = { x: ball.pos.x + vel.x * step, y: ball.pos.y + vel.y * step };
  const stranded =
    pos.x < 20 ||
    pos.x > WORLD.width - 20 ||
    pos.y < 20 ||
    pos.y > WORLD.height - 20 ||
    (Math.abs(pos.x - RED_LINE.x) < RED_LINE.halfWidth + 13 &&
      Math.abs(pos.y - RED_LINE.gate.y) > RED_LINE.gate.half - 13) ||
    islands.some(
      ({ id, pos: center, radius }) => id !== "society" && distance(pos, center) < radius,
    );
  if (stranded) return { pos: BALL_START, vel: { x: 0, y: 0 } };
  const drag = Math.exp(-0.9 * step);
  return { pos, vel: { x: vel.x * drag, y: vel.y * drag } };
}
