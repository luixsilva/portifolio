"use client";

import { type RefObject, useCallback, useEffect, useRef, useState } from "react";

import type { IslandId } from "@/data/portfolio";
import { BALL_START, type Ball, type Boat, stepBall, stepBoat } from "@/lib/voyage/physics";
import {
  RED_LINE,
  START,
  type Vec,
  cameraFor,
  clamp,
  distance,
  isGoal,
  islandInReach,
  islands,
  nextUnvisited,
  resolveTarget,
  timeScaleAt,
  yearAt,
} from "@/lib/voyage/world";

import { type Palette, type TrailPoint, drawSea, readPalette } from "./scenery";
import type { Water } from "./WaterContext";

const SMALL = 768;
const PANEL_WIDTH = 480;
const STORED_TRAIL = 9;
/** Seguindo um destino, a zona lenta não arrasta a viagem. */
const SLOWEST_ROUTE = 0.6;

const KEYS: Record<string, "up" | "down" | "left" | "right"> = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  w: "up", s: "down", a: "left", d: "right",
};
const keyOf = ({ key }: KeyboardEvent) => KEYS[key.length === 1 ? key.toLowerCase() : key];

type Elements = {
  map: RefObject<HTMLElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
  title: RefObject<HTMLElement | null>;
  needle: RefObject<SVGGElement | null>;
  buttons: RefObject<Partial<Record<IslandId, HTMLButtonElement | null>>>;
};

/** Estado que muda a cada quadro: fica fora do React. */
const createWorld = () => ({
  boat: { pos: START, vel: { x: 0, y: 0 }, heading: -0.35 } as Boat,
  ball: { pos: BALL_START, vel: { x: 0, y: 0 } } as Ball,
  trail: [] as TrailPoint[],
  target: null as Vec | null,
  destination: null as IslandId | null,
  reached: null as IslandId | null,
  /** Ilha cujo conteúdo já foi aberto antes da chegada: aportar nela não abre de novo. */
  opened: null as IslandId | null,
  /** Ilha com foco do teclado: a câmera a mostra enquanto o barco não parte. */
  focused: null as IslandId | null,
  keys: new Set<string>(),
  open: null as IslandId | null,
  visited: new Set<IslandId>(),
  reveal: Object.fromEntries(islands.map(({ id }) => [id, 0])) as Record<IslandId, number>,
  water: null as { kind: Water; since: number } | null,
  camera: null as Vec | null,
  scale: 1,
  opener: null as HTMLElement | null,
});

export function useVoyage(elements: Elements) {
  const world = useRef<ReturnType<typeof createWorld>>(null);
  const [open, setOpen] = useState<IslandId | null>(null);
  const [away, setAway] = useState(false);
  const [next, setNext] = useState(islands[0].name);
  const [goal, setGoal] = useState(false);
  const { map, canvas, title, needle, buttons } = elements;

  const getWorld = useCallback(() => (world.current ??= createWorld()), []);

  const show = useCallback((id: IslandId) => {
    const w = getWorld();
    w.open = id;
    w.reached = id;
    w.visited.add(id);
    w.water = null;
    setOpen(id);
  }, [getWorld]);

  const hide = useCallback(() => {
    getWorld().open = null;
    setOpen(null);
  }, [getWorld]);

  const jump = useCallback((pos: Vec) => {
    const w = getWorld();
    w.boat = { ...w.boat, pos, vel: { x: 0, y: 0 } };
    w.trail = [];
    w.target = null;
    w.reached = islandInReach(pos);
  }, [getWorld]);

  /** Leva o barco até a ilha. Com `openNow`, o conteúdo não espera a chegada. */
  const sailTo = useCallback((id: IslandId, openNow = false) => {
    const w = getWorld();
    const { dock } = islands.find((island) => island.id === id)!;
    w.opener = buttons.current[id] ?? null;
    w.focused = null;
    w.opened = openNow ? id : null;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      jump(dock);
      show(id);
      return;
    }
    if (w.open !== id) hide();
    w.target = dock;
    w.destination = openNow ? null : id;
    if (openNow) show(id);
  }, [buttons, getWorld, hide, jump, show]);

  const sailToNext = useCallback((openNow: boolean) => {
    const w = getWorld();
    sailTo(nextUnvisited(w.boat.pos, w.visited)?.id ?? "contato", openNow);
  }, [getWorld, sailTo]);

  const sailToPoint = useCallback((clientX: number, clientY: number) => {
    const w = getWorld();
    const box = map.current!.getBoundingClientRect();
    if (!w.camera) return;
    const { target, island } = resolveTarget({
      x: (clientX - box.left) / w.scale + w.camera.x,
      y: (clientY - box.top) / w.scale + w.camera.y,
    });
    if (island) return sailTo(island);
    hide();
    w.destination = null;
    w.opened = null;
    w.focused = null;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) jump(target);
    else w.target = target;
  }, [getWorld, hide, jump, map, sailTo]);

  const close = useCallback(() => {
    const { opener } = getWorld();
    hide();
    (opener ?? map.current)?.focus({ preventScroll: true });
  }, [getWorld, hide, map]);

  const stir = useCallback((kind: Water) => {
    getWorld().water = { kind, since: performance.now() };
  }, [getWorld]);

  useEffect(() => {
    const w = getWorld();
    const element = map.current!;
    const surface = canvas.current!;
    const ctx = surface.getContext("2d")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const currentYear = new Date().getFullYear();
    const view = { width: 0, height: 0 };
    let palette: Palette = readPalette(element);
    let onScreen = true;
    let frame = 0;
    let last = performance.now();
    let started: number | null = null;
    let reported = 0;
    let scoredAt = 0;
    let unveiled: number | null = null;

    const resize = () => {
      view.width = element.clientWidth;
      view.height = element.clientHeight;
      w.scale = view.width < SMALL ? 0.56 : clamp(view.width / 1440, 0.85, 1.15);
      w.camera = null;
      const density = Math.min(window.devicePixelRatio || 1, 2);
      surface.width = view.width * density;
      surface.height = view.height * density;
      ctx.setTransform(density, 0, 0, density, 0, 0);
    };

    const advance = (dt: number) => {
      const held = (key: string) => (w.keys.has(key) ? 1 : 0);
      const turn = held("right") - held("left");
      const push = held("up") - held("down");
      const steering = turn !== 0 || push !== 0;
      if (steering) {
        w.target = null;
        w.destination = null;
        w.opener = null;
        w.opened = null;
        w.focused = null;
      }
      const throttle = push > 0 ? 1 : push < 0 ? -0.45 : turn ? 0.35 : 0;
      const slow = timeScaleAt(w.boat.pos);
      w.boat = stepBoat(
        w.boat,
        { throttle, turn, target: w.target },
        dt,
        w.target ? Math.max(slow, SLOWEST_ROUTE) : slow,
      );

      let arrived = false;
      if (w.target && distance(w.boat.pos, w.target) < 30) {
        w.target = null;
        arrived = true;
        if (w.destination) {
          show(w.destination);
          w.destination = null;
        }
      }
      // Pilotando ou parando perto de uma ilha, o conteúdo dela se abre uma vez por visita ao cais.
      const reach = islandInReach(w.boat.pos);
      if (!reach) {
        w.reached = null;
        if (w.open && steering) hide();
      } else if (arrived && reach === w.opened) w.reached = reach;
      else if (!w.target && reach !== w.reached && !w.open && (steering || arrived)) show(reach);

      const ball = stepBall(w.ball, w.boat, dt);
      if (isGoal(ball.pos)) {
        w.ball = { pos: BALL_START, vel: { x: 0, y: 0 } };
        scoredAt = performance.now();
        setGoal(true);
      } else w.ball = ball;

      const { pos, vel, heading } = w.boat;
      const tip = w.trail.at(-1);
      if (Math.hypot(vel.x, vel.y) > 14 && (!tip || distance(tip, pos) > STORED_TRAIL))
        w.trail.push({ ...pos, heading, life: 1 });
      for (const point of w.trail) point.life -= dt * 0.42;
      w.trail = w.trail.filter((point) => point.life > 0);

      for (const island of islands)
        if (w.visited.has(island.id) || distance(pos, island.pos) < island.radius + 330)
          w.reveal[island.id] = Math.min(1, w.reveal[island.id] + dt * 1.1);
    };

    const follow = () => {
      // Com o painel aberto, o barco fica centralizado no mar que sobra.
      const small = view.width < SMALL;
      const width = view.width - (w.open && !small ? Math.min(PANEL_WIDTH, view.width * 0.42) : 0);
      const height = view.height * (w.open && small ? 0.25 : 1);
      const subject = islands.find(({ id }) => id === w.focused) ?? w.boat;
      const goalCamera = cameraFor(subject.pos, { width: width / w.scale, height: height / w.scale });
      if (!w.camera || reduced.matches) w.camera = goalCamera;
      else
        w.camera = {
          x: w.camera.x + (goalCamera.x - w.camera.x) * 0.09,
          y: w.camera.y + (goalCamera.y - w.camera.y) * 0.09,
        };
      return w.camera;
    };

    const draw = (now: number) => {
      const camera = follow();
      const { scale } = w;
      const year = yearAt(w.boat.pos, currentYear);
      const far = distance(w.boat.pos, START) > 70;
      const heading = title.current;
      const quiet =
        far || !heading
          ? null
          : {
              width: heading.offsetLeft + heading.offsetWidth + 16,
              height: heading.offsetTop + heading.offsetHeight + 16,
            };
      const redLineEdge = (RED_LINE.x - RED_LINE.halfWidth - 12 - camera.x) * scale;
      const shown = quiet && redLineEdge < quiet.width ? 0 : 1;
      unveiled = unveiled === null || reduced.matches ? shown : clamp(shown, unveiled - 0.06, unveiled + 0.06);
      drawSea(ctx, {
        view, scale, camera, year, now, palette, quiet,
        veil:
          unveiled < 1 && heading
            ? { bottom: heading.offsetTop + heading.offsetHeight + 16, opacity: unveiled }
            : null,
        boat: w.boat,
        boatScale: view.width < SMALL ? 1.45 : 1.2,
        ball: w.ball,
        trail: w.trail,
        target: w.target,
        visited: w.visited,
        reveal: w.reveal,
        water: w.water,
        intro: reduced.matches ? 1 : clamp((now - (started ??= now)) / 1300, 0, 1),
        still: reduced.matches,
      });

      for (const { id, pos, radius } of islands) {
        const button = buttons.current[id];
        if (!button) continue;
        const size = radius * scale;
        button.style.width = button.style.height = `${size * 2}px`;
        button.style.transform = `translate(${(pos.x - camera.x) * scale - size}px, ${(pos.y - camera.y) * scale - size}px)`;
        button.style.visibility = "visible";
        button.dataset.discovered = String(w.reveal[id] >= 0.5);
      }

      const ahead =
        nextUnvisited(w.boat.pos, w.visited) ?? islands.find(({ id }) => id === "contato")!;
      const angle = Math.atan2(ahead.pos.y - w.boat.pos.y, ahead.pos.x - w.boat.pos.x);
      needle.current?.setAttribute("transform", `rotate(${(angle * 180) / Math.PI + 90} 50 50)`);
      setAway(far);
      setNext(ahead.name);

      if (now - reported > 100) {
        reported = now;
        element.dataset.boat = `${Math.round(w.boat.pos.x)},${Math.round(w.boat.pos.y)}`;
        element.dataset.camera = `${camera.x},${camera.y},${scale}`;
        if (year === null) delete element.dataset.year;
        else element.dataset.year = String(year);
        if (w.water) element.dataset.water = w.water.kind;
        else delete element.dataset.water;
      }
      if (scoredAt && now - scoredAt > 1800) {
        scoredAt = 0;
        setGoal(false);
      }
    };

    const tick = (now: number) => {
      if (onScreen) {
        advance(Math.max(0, now - last) / 1000);
        draw(now);
      }
      last = now;
      frame = requestAnimationFrame(tick);
    };

    const release = () => w.keys.clear();
    const onKeyDown = (event: KeyboardEvent) => {
      const key = keyOf(event);
      const inPanel = (event.target as Element).closest("[data-testid=painel]");
      if (!key || inPanel || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      w.keys.add(key);
      // A repetição de uma tecla já pressionada não fecha o painel que acabou de abrir.
      if (w.open && !event.repeat) hide();
    };
    const onKeyUp = (event: KeyboardEvent) => w.keys.delete(keyOf(event));
    const onFocusIn = (event: FocusEvent) => {
      const button = event.target as HTMLElement;
      w.focused = button.matches(":focus-visible")
        ? (islands.find(({ id }) => buttons.current[id] === button)?.id ?? null)
        : null;
    };
    const onFocusOut = () => {
      w.focused = null;
      release();
    };
    // Focar uma ilha fora da tela faz o navegador rolar o mapa por dentro; quem se move é a câmera.
    const onScroll = () => element.scrollTo(0, 0);

    const sizes = new ResizeObserver(resize);
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
    });
    const theme = new MutationObserver(() => {
      palette = readPalette(element);
    });
    resize();
    sizes.observe(element);
    visibility.observe(element);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    element.addEventListener("keydown", onKeyDown);
    element.addEventListener("focusin", onFocusIn);
    element.addEventListener("focusout", onFocusOut);
    element.addEventListener("scroll", onScroll);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", release);
    // Com a aba oculta, o navegador suspende requestAnimationFrame.
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      visibility.disconnect();
      theme.disconnect();
      element.removeEventListener("keydown", onKeyDown);
      element.removeEventListener("focusin", onFocusIn);
      element.removeEventListener("focusout", onFocusOut);
      element.removeEventListener("scroll", onScroll);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", release);
    };
  }, [buttons, canvas, getWorld, hide, map, needle, show, title]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [close, open]);

  return { open, away, next, goal, sailTo, sailToNext, sailToPoint, close, stir };
}
