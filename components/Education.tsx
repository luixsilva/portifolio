import { GraduationCap } from "lucide-react";

import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/ui/reveal";
import { educationData } from "@/data/educationData";

export default function Education() {
  return (
    <div className="flex flex-col gap-8">
      <SectionHeading
        label="formação"
        title="Educação"
        description="Minha base acadêmica e técnica."
      />

      <ol className="relative space-y-8 border-s border-border ps-6 sm:ps-8">
        {educationData.map((item, index) => (
          <Reveal key={index} delay={0.05}>
            <li className="relative">
              <span
                aria-hidden="true"
                className="absolute -start-[2.05rem] top-1 flex size-5 items-center justify-center rounded-full border border-primary/40 bg-background text-primary sm:-start-[2.55rem]"
              >
                <GraduationCap className="size-2.5" />
              </span>

              <div className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-border px-3 py-1 font-mono text-xs text-muted-foreground">
                    {item.startDate} — {item.endDate}
                  </span>
                  <span className="rounded-full bg-primary/10 px-3 py-1 font-mono text-xs text-primary">
                    {item.type}
                  </span>
                </div>

                <h3 className="font-display text-lg font-semibold">
                  {item.educationTitle}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {item.instituition}
                </p>
              </div>
            </li>
          </Reveal>
        ))}
      </ol>
    </div>
  );
}
