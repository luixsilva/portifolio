import type { Water } from "@/components/voyage/WaterContext";

/** Respostas para "O que te trouxe aqui?", usadas no mapa e no site. */
export const ANSWERS: { label: string; subject: string; reply: string; water: Water }[] = [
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
