"use client";

import { useContext, useState } from "react";

import { type Water, WaterContext } from "@/components/voyage/WaterContext";
import { contacts } from "@/data/portfolio";

const ANSWERS: { label: string; subject: string; reply: string; water: Water }[] = [
  {
    label: "Tenho uma vaga",
    subject: "Vaga para desenvolvedor",
    reply: "Ótimo. Me conte sobre a vaga e o time.",
    water: "ondas",
  },
  {
    label: "Tenho uma ideia",
    subject: "Quero tirar uma ideia do papel",
    reply: "Boa. Me conte a ideia, mesmo que ainda esteja crua.",
    water: "brilho",
  },
  {
    label: "Vim olhar",
    subject: "Vi seu portfólio",
    reply: "Fique à vontade. Se quiser trocar uma ideia, é só escrever.",
    water: "calma",
  },
];

export default function ContactDetails() {
  const stir = useContext(WaterContext);
  const [answer, setAnswer] = useState<(typeof ANSWERS)[number] | null>(null);
  const subject = answer ? `?subject=${encodeURIComponent(answer.subject)}` : "";

  return (
    <article className="grid content-start gap-5">
      <h3 className="text-[28px]">O que te trouxe aqui?</h3>
      <div className="flex flex-wrap gap-2">
        {ANSWERS.map((option) => (
          <button
            key={option.label}
            type="button"
            aria-pressed={answer === option}
            onClick={() => {
              setAnswer(option);
              stir(option.water);
            }}
            className="min-h-11 rounded-full border-2 border-ink px-4 font-semibold aria-pressed:border-action aria-pressed:bg-action aria-pressed:text-on-action"
          >
            {option.label}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="text-xl leading-snug">
        {answer?.reply ?? "Fale comigo por onde preferir."}
      </p>
      <p>
        <a href={`mailto:${contacts.email}${subject}`} className="link inline-flex min-h-11 items-center text-xl font-semibold wrap-anywhere">
          {contacts.email}
        </a>
      </p>
      <p className="flex gap-x-6">
        <a href={contacts.linkedin} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center font-semibold">
          LinkedIn
        </a>
        <a href={contacts.github} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center font-semibold">
          GitHub
        </a>
      </p>
    </article>
  );
}
