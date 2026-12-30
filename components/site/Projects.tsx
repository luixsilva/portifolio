import Image from "next/image";

import type { ProjectWithGithub } from "@/components/content/ProjectDetails";
import ProjectVideo from "@/components/content/ProjectVideo";
import { SHAPE_OF } from "@/lib/points/projects";

import Stage from "./Stage";

function Links({ project: { title, link, code, github } }: { project: ProjectWithGithub }) {
  if (!link && !code) return null;
  const stars = github?.stars;
  return (
    <p className="mt-7 flex flex-wrap items-center gap-3">
      {link && (
        <a href={link} target="_blank" rel="noopener noreferrer" aria-label={`Abrir o ${title}`} className="box">
          Abrir
        </a>
      )}
      {code && (
        <a href={code} target="_blank" rel="noopener noreferrer" aria-label={`Ver o código do ${title}`} className="box">
          Ver o código
        </a>
      )}
      {stars ? <span className="code text-muted">{stars === 1 ? "1 estrela" : `${stars} estrelas`} no GitHub</span> : null}
    </p>
  );
}

function Preview({ project: { id, title, video, image } }: { project: ProjectWithGithub }) {
  if (id === "escalados") return <Stage />;
  if (video) return <ProjectVideo src={video} poster={image} label={`Vídeo do ${title}`} />;
  if (image)
    return (
      <Image
        src={image}
        alt={`Tela do ${title}`}
        width={1280}
        height={720}
        sizes="90vw"
        className="w-full border border-line"
      />
    );
  return null;
}

export function MainProject({ project }: { project: ProjectWithGithub }) {
  const { id, title, tagline, problem, features, technologies, note } = project;
  const shape = SHAPE_OF[id] ?? "mar";
  return (
    <article id={id} aria-labelledby={`${id}-titulo`}>
      <div data-shape={shape} className="flex min-h-svh flex-col justify-end gap-6 px-edge pb-[12vh] md:justify-center md:pb-0">
        <h2 id={`${id}-titulo`} className="max-w-[5em] text-[clamp(62px,15.5vw,300px)]">
          {title}
        </h2>
        <p className="max-w-[22em] text-[clamp(20px,1.8vw,28px)] leading-[1.4]">{tagline}</p>
      </div>
      <div data-shape={shape} data-dim=".25" className="px-edge pb-[clamp(90px,18vh,200px)]">
        <Preview project={project} />
        <div className="split mt-[clamp(36px,6vh,72px)]">
          <div>
            {problem && <p className="text-[clamp(21px,2vw,32px)] leading-[1.36] text-pretty">{problem}</p>}
            {note && <p className="code mt-5 text-[#d6d6d6]">{note}</p>}
            <p className="code mt-5 text-muted">{technologies.join(", ")}</p>
            <Links project={project} />
          </div>
          <ul className="rows">
            {features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}

export function StudyProjects({ projects }: { projects: ProjectWithGithub[] }) {
  return (
    <section id="estudos" aria-labelledby="estudos-titulo" data-shape="mar" data-dim=".6" className="px-edge pt-[22vh] pb-[16vh]">
      <h2 id="estudos-titulo" className="mb-[clamp(36px,7vh,80px)] text-[clamp(52px,8vw,150px)]">
        Projetos de estudo
      </h2>
      <div className="split">
        {projects.map((project) => (
          <article key={project.id}>
            <h3 className="mb-3 text-[clamp(30px,3vw,52px)]">{project.title}</h3>
            <p>{project.tagline}</p>
            <p className="code text-muted">{project.technologies.join(", ")}</p>
            <Links project={project} />
          </article>
        ))}
      </div>
    </section>
  );
}
