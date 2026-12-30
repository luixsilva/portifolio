import Link from "next/link";

import Contact from "@/components/site/Contact";
import { projects } from "@/data/portfolio";
import { SHAPE_OF } from "@/lib/points/projects";

const studies = projects.filter(({ island }) => island === "estudos");

const entries = [
  ...projects
    .filter(({ island }) => island !== "estudos")
    .map(({ id, title, tagline }) => ({ id, title, tagline })),
  { id: "estudos", title: "Projetos de estudo", tagline: `${studies.map(({ title }) => title).join(" e ")}.` },
];

export default function Home() {
  return (
    <main className="relative">
      <section data-shape="onda" className="flex min-h-svh flex-col px-edge pt-[clamp(96px,15vh,150px)] pb-8">
        <h1 className="text-[clamp(40px,min(12.6vw,25vh),250px)]">
          <span className="block">Desenvolvedor </span>
          <span className="typed">
            <span>full stack</span>
          </span>
        </h1>
        <p className="code mt-5 mb-[clamp(20px,4vh,44px)]">Luiz Silva / Sistemas web e mobile</p>
        <div className="border-t border-line" />
        <div className="mt-auto flex flex-wrap items-end justify-between gap-7 pt-7">
          <a href="#projetos" className="code quiet">
            Ver projetos ↓
          </a>
          <p className="code max-w-[46ch] bg-black py-2 text-[#d6d6d6] md:px-3">
            Crio sistemas web e mobile, da conversa com o cliente até o ar.
          </p>
        </div>
      </section>

      <section id="projetos" aria-label="Projetos" data-shape="mar" className="index px-edge py-[18vh]">
        {entries.map(({ id, title, tagline }) => (
          <Link
            key={id}
            href={`/projetos#${id}`}
            data-shape={SHAPE_OF[id]}
            className="flex min-h-[46svh] flex-col justify-end border-b border-line py-[clamp(20px,3.6vh,38px)] last:min-h-[30svh] md:min-h-0! md:justify-start"
          >
            <h2 className={id === "estudos" ? "text-[clamp(34px,4.6vw,84px)]" : "text-[clamp(50px,9.6vw,180px)]"}>
              {title}
            </h2>
            <p className="mt-2 text-[19px]">{tagline}</p>
          </Link>
        ))}
      </section>

      <Contact />
    </main>
  );
}
