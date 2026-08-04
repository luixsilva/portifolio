import {
  AlertTriangleIcon,
  ArrowUpRight,
  Code,
  GitBranch,
  Star,
} from "lucide-react";

import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/ui/reveal";
import { Button } from "@/components/ui/button";
import { projectsData } from "@/data/projectsData";
import { enrichProjects } from "@/lib/github";

export default async function Projects() {
  const projects = await enrichProjects(projectsData);
  return (
    <div className="flex flex-col gap-8">
      <SectionHeading
        label="projetos"
        title="Projetos em destaque"
        description="Alguns dos produtos que desenvolvi — clique para ver a demonstração ou o código-fonte."
      />

      {projects.length ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {projects.map((item, index) => (
            <Reveal key={item?.title} delay={index * 0.1}>
              <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5">
                <div className="relative aspect-video overflow-hidden bg-muted">
                  {item.previewVideo ? (
                    <video
                      src={item.previewVideo}
                      autoPlay
                      loop
                      muted
                      playsInline
                      aria-label={`Preview do projeto ${item.title}`}
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center bg-gradient-to-br from-primary/15 to-transparent">
                      <Code
                        className="size-10 text-primary/40"
                        aria-hidden="true"
                      />
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-card/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </div>

                <div className="flex flex-1 flex-col gap-3 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-xl font-semibold">
                      {item.title}
                    </h3>
                    {item.github?.stars ? (
                      <span className="flex shrink-0 items-center gap-1 rounded-full border border-border px-2 py-0.5 font-mono text-xs text-muted-foreground">
                        <Star className="size-3.5" aria-hidden="true" />
                        {item.github.stars}
                      </span>
                    ) : (
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors group-hover:border-primary/50 group-hover:text-primary">
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.github?.description ?? item.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {item.github?.language && (
                      <span className="rounded-md border border-primary/30 bg-primary/5 px-2 py-1 font-mono text-xs text-primary">
                        {item.github.language}
                      </span>
                    )}
                    {(item.github?.topics.length
                      ? item.github.topics
                      : item.technologies
                    )?.map((tec) => (
                      <span
                        key={tec}
                        className="rounded-md border border-border px-2 py-1 font-mono text-xs text-muted-foreground"
                      >
                        {tec}
                      </span>
                    ))}
                  </div>

                  {item.github?.forks ? (
                    <div className="flex items-center gap-1 pt-1 font-mono text-xs text-muted-foreground">
                      <GitBranch className="size-3.5" aria-hidden="true" />
                      {item.github.forks}
                    </div>
                  ) : null}

                  <div className="mt-auto flex gap-2 pt-3">
                    {item.link && (
                      <Button asChild size="sm" className="gap-1.5">
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Demo
                          <ArrowUpRight className="size-4" />
                        </a>
                      </Button>
                    )}
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="gap-1.5"
                    >
                      <a
                        href={item.code}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Code className="size-4" />
                        Código
                      </a>
                    </Button>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-6 rounded-2xl border-2 border-dashed border-border p-10 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-status/10 text-status">
            <AlertTriangleIcon className="size-5" aria-hidden="true" />
          </span>
          <div className="space-y-2">
            <h3 className="font-display text-xl font-semibold">
              Projetos em construção
            </h3>
            <p className="mx-auto max-w-md text-sm text-muted-foreground">
              Estou preparando algo especial. Novos projetos estarão disponíveis
              em breve.
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="gap-2">
            <a
              href="https://github.com/luixsilva"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Code className="size-4" />
              Explorar GitHub
            </a>
          </Button>
        </div>
      )}
    </div>
  );
}
