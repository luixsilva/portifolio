import { CheckCircle2, Briefcase } from "lucide-react";

import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/ui/reveal";
import { workerExperienceData } from "@/data/workerExperienceData";

export default function WorkerExperience() {
  return (
    <div className="flex flex-col gap-8">
      <SectionHeading
        label="experiência"
        title="Onde já trabalhei"
        description="Desenvolvendo soluções de ponta a ponta para clientes reais."
      />

      <ol className="relative space-y-8 border-s border-border ps-6 sm:ps-8">
        {workerExperienceData.map((item, index) => (
          <Reveal key={index} delay={0.05}>
            <li className="relative">
              <span
                aria-hidden="true"
                className="absolute -start-[2.05rem] top-1 flex size-5 items-center justify-center rounded-full border border-primary/40 bg-background text-primary sm:-start-[2.55rem]"
              >
                <Briefcase className="size-2.5" />
              </span>

              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-border px-3 py-1 font-mono text-xs text-muted-foreground">
                    {item.startDate} — {item.endDate}
                  </span>
                  <span className="rounded-full bg-primary/10 px-3 py-1 font-mono text-xs text-primary">
                    {item.period}
                  </span>
                </div>

                <h3 className="font-display text-xl font-semibold sm:text-2xl">
                  {item.jobTitle}
                </h3>
                <p className="text-sm font-medium text-primary">
                  {item.companyName}
                </p>

                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>

                <ul className="flex flex-col gap-2 pt-1">
                  {item.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-2 text-sm text-muted-foreground"
                    >
                      <CheckCircle2
                        className="mt-0.5 size-4 shrink-0 text-status"
                        aria-hidden="true"
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-1.5 pt-2">
                  {item.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-border px-2 py-1 font-mono text-xs text-muted-foreground"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </li>
          </Reveal>
        ))}
      </ol>
    </div>
  );
}
