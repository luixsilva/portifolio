"use client";

import { type RefObject, useEffect, useRef } from "react";

const SEEN = "carta:instrucoes";

const alreadySeen = () => {
  try {
    return localStorage.getItem(SEEN) !== null;
  } catch {
    return false;
  }
};

const remember = () => {
  try {
    localStorage.setItem(SEEN, "vistas");
  } catch {
    // Sem armazenamento, as instruções só voltam a aparecer na próxima visita.
  }
};

const Step = ({ icon, title, className = "", children }: {
  icon: React.ReactNode;
  title: string;
  className?: string;
  children: React.ReactNode;
}) => (
  <li className={`grid grid-cols-[64px_1fr] items-center gap-4 leading-snug ${className}`}>
    <svg viewBox="0 0 64 64" aria-hidden="true" className="size-16">
      <circle cx="32" cy="32" r="32" fill="#22b8c6" />
      {icon}
    </svg>
    <div>
      <strong className="block text-[19px]">{title}</strong>
      {children}
    </div>
  </li>
);

/** "Clique" ou "Toque", conforme o aparelho. */
const Press = () => (
  <>
    <span className="pointer-coarse:hidden">Clique</span>
    <span className="hidden pointer-coarse:inline">Toque</span>
  </>
);

type Props = { dialog: RefObject<HTMLDialogElement | null>; onStart: () => void };

export default function IntroDialog({ dialog, onStart }: Props) {
  useEffect(() => {
    if (!alreadySeen() && !dialog.current?.open) dialog.current?.showModal();
  }, [dialog]);

  const reading = useRef(false);
  const start = () => dialog.current?.close();
  // Fechar por qualquer caminho entrega o leme, menos para quem foi ler o texto.
  const closed = () => {
    remember();
    if (!reading.current) onStart();
    reading.current = false;
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="instrucoes"
      onClose={closed}
      onClick={(event) => event.target === event.currentTarget && start()}
      className="m-auto max-h-[calc(100svh-24px)] w-[min(620px,calc(100vw-24px))] overflow-auto rounded-[28px] bg-paper text-ink backdrop:bg-[rgb(4_40_60/.5)]"
    >
      <div className="p-[clamp(22px,4vw,40px)]">
        <h2 id="instrucoes" className="mb-2 text-[clamp(28px,5vw,42px)]">
          Pegue o leme
        </h2>
        <p>Este portfólio é um mapa. Cada ilha guarda um projeto ou uma parte da minha história, e no fim da Grand Line há um tesouro.</p>
        <ul className="my-6 grid gap-[18px]">
          <Step
            title="Escolha um destino"
            icon={
              <>
                <circle cx="40" cy="25" r="15" fill="#ffe7a3" />
                <circle cx="40" cy="25" r="11" fill="#ffb52e" />
                <path d="M12 48Q20 36 30 35" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="4 4" />
                <path d="m37 25 4 18 4-6 7-1z" fill="#fff" stroke="#062b40" strokeWidth="2.5" strokeLinejoin="round" />
              </>
            }
          >
            <Press /> em uma ilha ou em qualquer ponto do mar, e o barco vai até lá.
          </Step>
          <Step
            title="Ou pilote você mesmo"
            className="pointer-coarse:hidden"
            icon={
              <>
                <g fill="#fff" stroke="#062b40" strokeWidth="2">
                  <rect x="25" y="16" width="14" height="14" rx="3" />
                  <rect x="9" y="33" width="14" height="14" rx="3" />
                  <rect x="25" y="33" width="14" height="14" rx="3" />
                  <rect x="41" y="33" width="14" height="14" rx="3" />
                </g>
                <path d="m32 20 4 6h-8zM32 43l4-6h-8zM13 40l6-4v8zM51 40l-6-4v8z" fill="#062b40" />
              </>
            }
          >
            Use as setas do teclado. O barco derrapa nas curvas.
          </Step>
          <Step
            title="Siga a bússola"
            icon={
              <>
                <circle cx="32" cy="32" r="22" fill="#fff" stroke="#062b40" strokeWidth="2.5" />
                <path d="m43 18-6 18-10-8z" fill="#d4264a" />
                <path d="m21 46 6-18 10 8z" fill="#062b40" />
              </>
            }
          >
            Ela aponta para a próxima ilha. <Press /> nela para ir direto.
          </Step>
        </ul>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
          <button
            type="button"
            autoFocus
            onClick={start}
            className="land min-h-[52px] rounded-full bg-action px-8 text-lg text-on-action"
          >
            Zarpar
          </button>
          <a
            href="#texto"
            onClick={() => {
              reading.current = true;
              dialog.current?.close();
            }}
            className="link inline-flex min-h-11 items-center font-semibold"
          >
            Prefiro o currículo em texto
          </a>
        </div>
      </div>
    </dialog>
  );
}
