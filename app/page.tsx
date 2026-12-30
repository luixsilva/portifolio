import { ExperienceDetails, JourneyDetails } from "@/components/content/CareerDetails";
import ContactDetails from "@/components/content/ContactDetails";
import { ProjectDetails, StudyProjects } from "@/components/content/ProjectDetails";
import TreasureDetails from "@/components/content/TreasureDetails";
import TextVersion from "@/components/TextVersion";
import VoyageMap from "@/components/voyage/VoyageMap";
import { projects as localProjects } from "@/data/portfolio";
import { enrichProjects } from "@/lib/github";

export default async function Home() {
  const projects = await enrichProjects(localProjects);
  const detailsOf = (id: string) => (
    <ProjectDetails project={projects.find((project) => project.id === id)!} />
  );

  return (
    <>
      <VoyageMap
        panels={{
          escalados: detailsOf("escalados"),
          society: detailsOf("society"),
          "drive-pro": detailsOf("drive-pro"),
          estudos: <StudyProjects projects={projects.filter(({ island }) => island === "estudos")} />,
          experiencia: <ExperienceDetails />,
          trajetoria: <JourneyDetails />,
          contato: <ContactDetails />,
          tesouro: <TreasureDetails />,
        }}
      />
      <TextVersion projects={projects} />
      <footer className="bg-sea px-[clamp(16px,3vw,40px)] py-6">
        <p className="mx-auto max-w-[1240px]">Luiz Silva, {new Date().getFullYear()}. Feito com Next.js, TypeScript e Canvas.</p>
      </footer>
    </>
  );
}
