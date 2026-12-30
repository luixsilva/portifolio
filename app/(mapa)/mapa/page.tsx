import { ExperienceDetails, JourneyDetails } from "@/components/content/CareerDetails";
import ContactDetails from "@/components/content/ContactDetails";
import { ProjectDetails, StudyProjects } from "@/components/content/ProjectDetails";
import TreasureDetails from "@/components/content/TreasureDetails";
import VoyageMap from "@/components/voyage/VoyageMap";
import { projects as localProjects } from "@/data/portfolio";
import { enrichProjects } from "@/lib/github";

export default async function MapPage() {
  const projects = await enrichProjects(localProjects);
  const detailsOf = (id: string) => (
    <ProjectDetails project={projects.find((project) => project.id === id)!} />
  );

  return (
    <main>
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
    </main>
  );
}
