"use client";

import Link from "next/link";
import { useState } from "react";

import { ANSWERS } from "@/components/content/answers";
import { contacts } from "@/data/portfolio";

export default function Contact() {
  const [answer, setAnswer] = useState<(typeof ANSWERS)[number] | null>(null);
  const subject = answer ? `?subject=${encodeURIComponent(answer.subject)}` : "";

  return (
    <section
      id="contato"
      aria-labelledby="contato-titulo"
      data-shape="barco"
      data-water={answer?.water}
      className="flex min-h-[130svh] flex-col items-start px-edge pt-[18vh] pb-6"
    >
      <h2 id="contato-titulo" className="max-w-[6em] text-[clamp(52px,8vw,150px)]">
        O que te trouxe aqui?
      </h2>
      <div className="mt-8 mb-5 flex flex-wrap gap-2.5">
        {ANSWERS.map((option) => (
          <button
            key={option.label}
            type="button"
            className="box"
            aria-pressed={answer === option}
            onClick={() => setAnswer(option)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="code">
        {answer?.reply ?? "Fale comigo por onde preferir."}
      </p>
      <a
        href={`mailto:${contacts.email}${subject}`}
        className="inline-flex min-h-11 items-center text-[clamp(23px,4vw,66px)] leading-[1.3] font-bold wrap-anywhere underline decoration-2 underline-offset-8 [font-stretch:75%]"
      >
        {contacts.email}
      </a>
      <p className="mt-6 flex flex-wrap gap-3">
        <a href={contacts.linkedin} target="_blank" rel="noopener noreferrer" className="box">
          LinkedIn
        </a>
        <a href={contacts.github} target="_blank" rel="noopener noreferrer" className="box">
          GitHub
        </a>
      </p>
      <footer className="code mt-auto flex w-full flex-wrap items-center justify-between gap-x-6">
        <span>Luiz Silva, {new Date().getFullYear()}</span>
        <Link href="/mapa" prefetch={false} className="quiet">
          Navegar pelo mapa
        </Link>
      </footer>
    </section>
  );
}
