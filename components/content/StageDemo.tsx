"use client";

import { useState } from "react";

import { transposeChord } from "@/lib/chords";

/** Música original e fictícia: pares de acorde e trecho da letra. */
export const SONG = [
  [["G", "Quando a noite "], ["D", "vem"]],
  [["Em", "tua luz me "], ["C", "guia"]],
  [["G", "sigo o teu "], ["D", "caminho"]],
  [["C", "até nascer o "], ["G", "dia"]],
];

const button =
  "min-h-11 min-w-11 rounded-lg border border-[#47506b] px-3.5 aria-pressed:border-[#f0b25a] aria-pressed:bg-[#f0b25a] aria-pressed:font-bold aria-pressed:text-[#1a1206]";

/** Amostra do modo de palco do Escalados, com as cores do próprio app. */
export default function StageDemo() {
  const [chords, setChords] = useState(true);
  const [tone, setTone] = useState(0);

  return (
    <div data-testid="palco" className="grid content-start gap-5 bg-[#0f1422] p-5 text-[#e9ebf3]">
      <div className="flex flex-wrap justify-between gap-2.5">
        <div className="flex gap-1">
          <button type="button" className={button} aria-pressed={chords} onClick={() => setChords(true)}>
            Cifra
          </button>
          <button type="button" className={button} aria-pressed={!chords} onClick={() => setChords(false)}>
            Letra
          </button>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" className={button} aria-label="Baixar o tom" onClick={() => setTone(tone - 1)}>
            −
          </button>
          <output aria-label="Tom" className="min-w-9 text-center font-bold">
            {transposeChord("G", tone)}
          </output>
          <button type="button" className={button} aria-label="Subir o tom" onClick={() => setTone(tone + 1)}>
            +
          </button>
        </div>
      </div>
      <div className="grid gap-2.5 text-[21px] leading-snug">
        {SONG.map((line) => (
          <p key={line[0][1]} className="flex flex-wrap">
            {line.map(([chord, words]) => (
              <span key={words} className="grid whitespace-pre">
                {chords && (
                  <b data-testid="acorde" className="text-[17px] text-[#f0b25a]">
                    {transposeChord(chord, tone)}
                  </b>
                )}
                <span>{words}</span>
              </span>
            ))}
          </p>
        ))}
      </div>
      <p className="text-sm text-[#b4bbcd]">
        Amostra do modo de palco, com música fictícia. Mude o tom e veja os acordes.
      </p>
    </div>
  );
}
