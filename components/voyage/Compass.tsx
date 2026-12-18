import type { RefObject } from "react";

type Props = { next: string; needle: RefObject<SVGGElement | null>; onSail: (openNow: boolean) => void };

export default function Compass({ next, needle, onSail }: Props) {
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onSail(event.detail === 0);
      }}
      className="absolute bottom-5 left-[clamp(12px,2.4vw,32px)] z-10 flex items-center gap-2.5 rounded-full text-left"
    >
      <svg viewBox="0 0 100 100" aria-hidden="true" className="size-[86px]">
        <circle cx="50" cy="50" r="46" fill="var(--paper)" stroke="var(--action)" strokeWidth="1.5" />
        <circle cx="50" cy="50" r="38" fill="none" stroke="var(--action)" strokeWidth="5" strokeDasharray="1 4.97" />
        <g ref={needle}>
          <path d="M50 10 60 50H40Z" fill="var(--action)" />
          <path d="M50 90 60 50H40Z" fill="none" stroke="var(--action)" strokeWidth="2" />
        </g>
      </svg>
      <span className="rounded-[14px] bg-paper px-3 py-1 text-[15px] leading-tight">
        Próxima ilha
        <strong className="land block text-base">{next}</strong>
      </span>
    </button>
  );
}
