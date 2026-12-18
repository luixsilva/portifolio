import { ExperienceDetails, JourneyDetails, SkillsList } from "@/components/content/CareerDetails";
import ContactDetails from "@/components/content/ContactDetails";
import { ProjectDetails, type ProjectWithGithub, StudyProjects } from "@/components/content/ProjectDetails";

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section>
    <h2 className="mb-9 text-[clamp(32px,4vw,52px)]">{title}</h2>
    {children}
  </section>
);

export default function TextVersion({ projects }: { projects: ProjectWithGithub[] }) {
  const [featured, ...others] = projects;
  return (
    <main
      id="texto"
      className="mx-auto grid max-w-[1320px] gap-[clamp(64px,9vw,120px)] px-[clamp(16px,3vw,40px)] py-[clamp(56px,9vw,120px)]"
    >
      <Section title="Projetos">
        <ProjectDetails project={featured} featured />
        <div className="mt-[72px] grid gap-x-16 gap-y-14 md:grid-cols-2">
          {others
            .filter(({ island }) => island !== "estudos")
            .map((project) => (
              <ProjectDetails key={project.id} project={project} />
            ))}
          <StudyProjects projects={others.filter(({ island }) => island === "estudos")} />
        </div>
      </Section>
      <div className="grid gap-x-16 gap-y-[clamp(64px,9vw,120px)] md:grid-cols-2">
        <Section title="Experiência">
          <ExperienceDetails />
        </Section>
        <Section title="Trajetória">
          <JourneyDetails />
        </Section>
      </div>
      <Section title="Tecnologias">
        <SkillsList />
      </Section>
      <Section title="Contato">
        <ContactDetails />
      </Section>
    </main>
  );
}
