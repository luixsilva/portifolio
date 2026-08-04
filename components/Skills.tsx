import { Database, Layers, Server, Wrench } from "lucide-react";

import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/ui/reveal";
import { skillsByCategory, type SkillCategory } from "@/data/skillsData";

const CATEGORY_ICONS: Record<SkillCategory["icon"], typeof Layers> = {
  frontend: Layers,
  backend: Server,
  database: Database,
  tools: Wrench,
};

export default function Skills() {
  return (
    <div className="flex flex-col gap-8">
      <SectionHeading
        label="skills"
        title="Tecnologias e ferramentas"
        description="Um conjunto de tecnologias que uso para transformar ideias em produtos — do banco de dados à interface."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {skillsByCategory.map((group, index) => {
          const Icon = CATEGORY_ICONS[group.icon];
          return (
            <Reveal key={group.category} delay={index * 0.08}>
              <div className="group flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-lg font-semibold">
                    {group.category}
                  </h3>
                </div>

                <div className="flex flex-wrap gap-2">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-border bg-background px-3 py-1.5 font-mono text-xs text-muted-foreground transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:text-foreground"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
