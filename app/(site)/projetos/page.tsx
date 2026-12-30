import type { Metadata } from "next";
import Link from "next/link";

import { MainProject, StudyProjects } from "@/components/site/Projects";
import { projects as localProjects } from "@/data/portfolio";
import { enrichProjects } from "@/lib/github";

export const metadata: Metadata = {
  title: "Projetos de Luiz Silva",
  description: "Escalados, Society SaaS, Drive Pro e projetos de estudo.",
};

export default async function ProjectsPage() {
  const projects = await enrichProjects(localProjects);
  return (
    <main className="relative">
      <h1 className="sr-only">Projetos</h1>
      {projects
        .filter(({ island }) => island !== "estudos")
        .map((project) => (
          <MainProject key={project.id} project={project} />
        ))}
      <StudyProjects projects={projects.filter(({ island }) => island === "estudos")} />
      <section
        data-shape="barco"
        data-dim=".6"
        className="flex min-h-[70svh] flex-wrap content-center items-center justify-between gap-5 px-edge py-[14vh]"
      >
        <h2 className="text-[clamp(46px,7vw,130px)]">
          <Link href="/#contato" className="decoration-4 underline-offset-[10px] hover:underline">
            Vamos conversar
          </Link>
        </h2>
        <Link href="/" className="code quiet">
          Voltar ao início
        </Link>
      </section>
    </main>
  );
}
