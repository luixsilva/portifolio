"use client";

import { useEffect, useRef } from "react";

type Props = { label: string; onClose: () => void; children: React.ReactNode };

export default function IslandPanel({ label, onClose, children }: Props) {
  const panel = useRef<HTMLElement>(null);

  useEffect(() => {
    // Quem está pilotando pelo teclado continua com o leme; os demais vão para o conteúdo.
    const active = document.activeElement;
    if (active?.matches("[data-testid=mapa] button")) panel.current?.focus({ preventScroll: true });
  }, []);

  return (
    <aside
      ref={panel}
      tabIndex={-1}
      data-testid="painel"
      aria-label={label}
      onClick={(event) => event.stopPropagation()}
      className="absolute inset-x-0 bottom-0 z-20 max-h-3/4 cursor-auto touch-auto overflow-y-auto overscroll-contain border-t-[3px] border-ink bg-paper px-[18px] pb-6 outline-none md:left-auto md:top-0 md:max-h-none md:w-[min(480px,42%)] md:border-t-0 md:border-l-[3px] md:px-8 md:pb-8"
    >
      <div className="sticky top-0 z-10 mb-1 flex justify-end bg-paper py-1.5">
        <button type="button" onClick={onClose} className="link min-h-11 font-semibold">
          Voltar ao mar
        </button>
      </div>
      {children}
    </aside>
  );
}
