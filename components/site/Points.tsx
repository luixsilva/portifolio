"use client";

import { useEffect, useRef } from "react";

import type { Water } from "@/components/voyage/WaterContext";
import { createRenderer, type Frame } from "@/lib/points/renderer";
import { activeScene, type Shape } from "@/lib/points/shapes";

const CHOP: Record<Water, number> = { ondas: 2, brilho: 1.4, calma: 0.35 };
const NARROW = 800;
/** Quadros lentos seguidos até desenhar menos pontos. */
const PATIENCE = 45;

/**
 * Malha de pontos atrás do site. As seções pedem uma forma com `data-shape`,
 * escurecem os pontos com `data-dim` e agitam o mar com `data-water`.
 */
export default function Points() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const hover = matchMedia("(hover: hover)");
    const count = innerWidth < NARROW ? 15_000 : 34_000;
    const state: Frame = {
      from: "onda", to: "onda", blend: 1, time: 4, dim: 1, chop: 1, shock: 1,
      mouse: [9, 9], narrow: false, share: 1,
    };
    let renderer = createRenderer(canvas, count);
    let pointer: [number, number] | null = null;
    let active: HTMLElement | null = null;
    let last = 0;
    let slow = 0;
    let drawn = "";
    let request = 0;

    const locate = ({ clientX, clientY }: PointerEvent): [number, number] => [
      (clientX / innerWidth) * 2 - 1,
      1 - (clientY / innerHeight) * 2,
    ];
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (!pointer) state.mouse = locate(event);
      pointer = locate(event);
    };
    const onDown = (event: PointerEvent) => {
      if (still.matches) return;
      state.mouse = locate(event);
      // No toque, o dedo sai da tela: só a onda de choque fica.
      if (event.pointerType === "mouse") pointer = state.mouse;
      state.shock = 0;
    };
    const onLost = (event: Event) => event.preventDefault();
    const onRestored = () => {
      renderer = createRenderer(canvas, count);
      drawn = "";
    };

    const pickScene = () => {
      const pointed = [...document.querySelectorAll<HTMLElement>("a[data-shape]")].find(
        (link) => link.matches(":focus-visible") || (hover.matches && link.matches(":hover")),
      );
      if (pointed) return pointed;
      const scenes = [...document.querySelectorAll<HTMLElement>("main [data-shape]")];
      return scenes[activeScene(scenes.map((scene) => scene.getBoundingClientRect().top), innerHeight * 0.55)];
    };

    const frame = (now: number) => {
      request = requestAnimationFrame(frame);
      const elapsed = (now - last) / 1000;
      const delta = Math.min(0.1, elapsed);
      last = now;

      const scene = pickScene();
      if (!scene) return;
      if (scene !== active) {
        active?.removeAttribute("data-active");
        scene.setAttribute("data-active", "");
        active = scene;
      }
      const shape = scene.dataset.shape as Shape;
      state.narrow = innerWidth < NARROW;
      const dim = Number(scene.dataset.dim ?? 1) * (state.narrow && scene.dataset.dim ? 0.4 : 1);
      const water = scene.dataset.water as Water | undefined;
      const chop = water ? CHOP[water] : 1;

      if (still.matches) {
        Object.assign(state, { from: shape, to: shape, blend: 1, dim, chop, shock: 1, mouse: [9, 9] });
      } else {
        if (shape !== state.to && state.blend === 1) Object.assign(state, { from: state.to, to: shape, blend: 0 });
        state.time += delta;
        state.blend = Math.min(1, state.blend + delta / 1.3);
        state.shock = Math.min(1, state.shock + delta * 0.9);
        state.dim += (dim - state.dim) * Math.min(1, delta * 5);
        state.chop += (chop - state.chop) * Math.min(1, delta * 2);
        if (pointer) {
          const ease = Math.min(1, delta * 9);
          state.mouse = [
            state.mouse[0] + (pointer[0] - state.mouse[0]) * ease,
            state.mouse[1] + (pointer[1] - state.mouse[1]) * ease,
          ];
        } else if (state.shock === 1) state.mouse = [9, 9];
        // Um intervalo muito longo é a volta de uma aba oculta, não um aparelho lento.
        if (elapsed < 0.5) slow = elapsed > 1 / 28 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > PATIENCE && state.share > 0.4) {
          state.share *= 0.7;
          slow = 0;
        }
      }
      canvas.dataset.current = state.to;
      if (!renderer) return;
      // Parado, só redesenha quando algo muda.
      const key = still.matches ? [shape, dim, chop, innerWidth, innerHeight].join() : "";
      if (key && key === drawn) return;
      drawn = key;
      renderer.draw(state);
    };

    addEventListener("pointermove", onMove);
    addEventListener("pointerdown", onDown);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    request = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(request);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      renderer?.dispose();
    };
  }, []);

  return <canvas ref={ref} data-testid="pontos" aria-hidden="true" className="fixed inset-0 size-full" />;
}
