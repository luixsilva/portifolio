import Image from "next/image";

import type { Project } from "@/data/portfolio";
import type { EnrichedProject } from "@/lib/github";

import ProjectVideo from "./ProjectVideo";
import StageDemo from "./StageDemo";

export type ProjectWithGithub = Project & { github?: EnrichedProject };

const External = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center font-semibold">
    {children}
  </a>
);

function Preview({ project }: { project: Project }) {
  if (project.id === "escalados") return <StageDemo />;
  if (project.video)
    return <ProjectVideo src={project.video} poster={project.image} label={`Vídeo do ${project.title}`} />;
  if (project.image)
    return (
      <Image
        src={project.image}
        alt={`Tela do ${project.title}`}
        width={1280}
        height={720}
        sizes="(min-width: 768px) 600px, 100vw"
        className="w-full border border-line"
      />
    );
  return null;
}

export function ProjectDetails({ project, featured = false }: { project: ProjectWithGithub; featured?: boolean }) {
  const stars = project.github?.stars;
  return (
    <article className={featured ? "grid gap-x-16 gap-y-8 md:grid-cols-2" : "grid content-start gap-4"}>
      {!featured && project.id !== "escalados" && <Preview project={project} />}
      <div className="grid content-start gap-4">
        <h3 className={featured ? "text-[clamp(36px,6vw,76px)]" : "text-[28px]"}>{project.title}</h3>
        <p className="text-xl leading-snug">{project.tagline}</p>
        {project.problem && <p>{project.problem}</p>}
        <ul className="bullets">
          {project.features.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
        {project.note && <p className="text-soft">{project.note}</p>}
        <p className="text-soft">{project.technologies.join(", ")}</p>
        {(project.link || project.code) && (
          <p className="flex flex-wrap items-center gap-x-6">
            {project.link && <External href={project.link}>Abrir o {project.title}</External>}
            {project.code && <External href={project.code}>Ver o código</External>}
            {stars ? <span className="text-soft">{stars === 1 ? "1 estrela" : `${stars} estrelas`} no GitHub</span> : null}
          </p>
        )}
      </div>
      {(featured || project.id === "escalados") && <Preview project={project} />}
    </article>
  );
}

export function StudyProjects({ projects }: { projects: ProjectWithGithub[] }) {
  return (
    <article className="grid content-start gap-5">
      <h3 className="text-[28px]">Projetos de estudo</h3>
      {projects.map((project) => (
        <div key={project.id}>
          <p>
            <strong>{project.title}.</strong> {project.tagline}{" "}
            <span className="text-soft">{project.technologies.join(", ")}</span>
          </p>
          <p className="flex flex-wrap gap-x-6">
            {project.link && <External href={project.link}>Abrir</External>}
            {project.code && <External href={project.code}>Ver o código</External>}
          </p>
        </div>
      ))}
    </article>
  );
}
