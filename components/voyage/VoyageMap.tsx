"use client";

import { type ReactNode, useRef } from "react";

import ThemeToggle from "@/components/ThemeToggle";
import type { IslandId } from "@/data/portfolio";
import { islands } from "@/lib/voyage/world";

import Compass from "./Compass";
import IntroDialog from "./IntroDialog";
import IslandPanel from "./IslandPanel";
import { useVoyage } from "./useVoyage";
import { WaterContext } from "./WaterContext";

export default function VoyageMap({ panels }: { panels: Record<IslandId, ReactNode> }) {
  const map = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const needle = useRef<SVGGElement>(null);
  const buttons = useRef<Partial<Record<IslandId, HTMLButtonElement | null>>>({});
  const intro = useRef<HTMLDialogElement>(null);
  const { open, away, next, goal, sailTo, sailToNext, sailToPoint, close, stir } = useVoyage({
    map, canvas, title, needle, buttons,
  });

  return (
    <>
      <section
        ref={map}
        data-testid="mapa"
        tabIndex={0}
        aria-label="Carta de navegação. Use as setas para pilotar ou Tab para escolher uma ilha."
        onClick={(event) => sailToPoint(event.clientX, event.clientY)}
        className="relative h-svh min-h-[560px] cursor-crosshair touch-pan-y touch-pinch-zoom overflow-hidden bg-sea -outline-offset-4"
      >
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 block size-full" />

        {islands.map(({ id, name }) => (
          <button
            key={id}
            ref={(element) => {
              buttons.current[id] = element;
            }}
            type="button"
            data-discovered="false"
            onClick={(event) => {
              event.stopPropagation();
              sailTo(id, event.detail === 0);
            }}
            style={{ visibility: "hidden" }}
            className="group absolute top-0 left-0 touch-pan-y touch-pinch-zoom rounded-full"
          >
            <span className="land absolute bottom-full left-1/2 -translate-x-1/2 -translate-y-1 rounded-[14px] bg-paper px-2 text-[15px] leading-snug whitespace-nowrap group-hover:bg-ink group-hover:text-paper group-data-[discovered=false]:font-medium group-data-[discovered=false]:italic group-data-[discovered=false]:[font-stretch:100%] md:text-[17px]">
              {name}
            </span>
          </button>
        ))}

        <header
          onClick={(event) => event.stopPropagation()}
          className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center gap-1.5 p-2 text-sm *:pointer-events-auto md:gap-5 md:px-10 md:py-3.5 md:text-[17px]"
        >
          {away && (
            <span className="land hidden rounded-[14px] bg-paper px-3 py-1 md:block">Luiz Silva</span>
          )}
          <a href="#texto" className="pill mr-auto md:mr-0 md:ml-auto">
            Currículo<span className="hidden md:inline">&nbsp;em texto</span>
          </a>
          <button type="button" className="pill" onClick={() => intro.current?.showModal()}>
            Como navegar
          </button>
          <ThemeToggle />
        </header>

        <div
          ref={title}
          className={`pointer-events-none absolute top-[84px] left-[clamp(16px,3vw,40px)] max-w-[calc(100vw-32px)] transition-opacity duration-300 ${away ? "opacity-0" : ""}`}
        >
          <h1 className="mb-4 text-[clamp(46px,5.6vw,84px)] font-black whitespace-nowrap">Luiz Silva</h1>
          <p className="max-w-[24em] text-[clamp(17px,1.5vw,21px)] leading-[1.4]">
            Desenvolvedor full stack. Crio sistemas web e mobile, da conversa com o cliente até o ar.
          </p>
        </div>

        <Compass next={next} needle={needle} onSail={sailToNext} />

        <p
          role="status"
          className="land pointer-events-none absolute top-1/4 left-1/2 z-10 -translate-x-1/2 text-[clamp(48px,10vw,130px)] leading-none text-white [paint-order:stroke_fill] [-webkit-text-stroke:6px_#062b40]"
        >
          {goal ? "Gol!" : ""}
        </p>

        {open && (
          <WaterContext value={stir}>
            <IslandPanel key={open} label={islands.find(({ id }) => id === open)!.name} onClose={close}>
              {panels[open]}
            </IslandPanel>
          </WaterContext>
        )}
      </section>
      <IntroDialog dialog={intro} onStart={() => map.current?.focus({ preventScroll: true })} />
    </>
  );
}
