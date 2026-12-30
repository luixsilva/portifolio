"use client";

import { useState } from "react";

import { SONG } from "@/components/content/StageDemo";
import { transposeChord } from "@/lib/chords";

/** Amostra do modo de palco do Escalados, em tamanho de vitrine. */
export default function Stage() {
  const [chords, setChords] = useState(true);
  const [tone, setTone] = useState(0);

  return (
    <div data-testid="palco" className="grid gap-[clamp(24px,4vh,48px)] border border-line bg-black p-[clamp(16px,4vw,64px)]">
      <div className="text-[clamp(26px,4.6vw,80px)] leading-[1.1] font-semibold [font-stretch:84%]">
        {SONG.map((line) => (
          <p key={line[0][1]} className="flex flex-wrap">
            {line.map(([chord, words]) => (
              <span key={words} className="grid whitespace-pre">
                {chords && (
                  <b data-testid="acorde" className="font-mono text-[.42em] leading-[1.7] font-medium text-muted">
                    {transposeChord(chord, tone)}
                  </b>
                )}
                <span>{words}</span>
              </span>
            ))}
          </p>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-1 md:gap-2.5">
        <button type="button" className="box px-2.5 md:px-3.5" aria-pressed={chords} onClick={() => setChords(true)}>
          Cifra
        </button>
        <button type="button" className="box px-2.5 md:px-3.5" aria-pressed={!chords} onClick={() => setChords(false)}>
          Letra
        </button>
        <button type="button" className="box" aria-label="Baixar o tom" onClick={() => setTone(tone - 1)}>
          −
        </button>
        <output aria-label="Tom" className="min-w-8 text-center font-mono text-xl font-medium">
          {transposeChord("G", tone)}
        </output>
        <button type="button" className="box" aria-label="Subir o tom" onClick={() => setTone(tone + 1)}>
          +
        </button>
        <p className="code text-muted md:ml-2">Amostra do modo de palco, com música fictícia. Mude o tom.</p>
      </div>
    </div>
  );
}
