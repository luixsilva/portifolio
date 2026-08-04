import ContactMe from "@/components/ContactMe";
import CustomDock from "@/components/CustomDock";
import Education from "@/components/Education";
import Footer from "@/components/Footer";
import Intro from "@/components/Intro";
import Navbar from "@/components/Navbar";
import Projects from "@/components/Projects";
import Skills from "@/components/Skills";
import WorkerExperience from "@/components/WorkerExperience";
import { Meteors } from "@/components/ui/meteors";

export default function Home() {
  return (
    <div className="relative min-h-screen w-full bg-background font-sans">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(60%_40%_at_50%_-10%,color-mix(in_oklch,var(--primary)_12%,transparent),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(40%_30%_at_100%_100%,color-mix(in_oklch,var(--status)_8%,transparent),transparent)]" />
        <div className="absolute inset-0 hidden dark:block">
          <Meteors angle={250} number={30} />
        </div>
      </div>

      <Navbar />

      <main
        id="conteudo"
        className="mx-auto flex w-full max-w-5xl flex-col gap-24 px-4 pb-28 pt-28 sm:px-8"
      >
        <Intro />

        <section id="experiencia" aria-label="Experiência" className="scroll-mt-24">
          <WorkerExperience />
        </section>

        <section id="projetos" aria-label="Projetos" className="scroll-mt-24">
          <Projects />
        </section>

        <section id="skills" aria-label="Skills" className="scroll-mt-24">
          <Skills />
        </section>

        <section id="formacao" aria-label="Formação" className="scroll-mt-24">
          <Education />
        </section>

        <section id="contato" aria-label="Contato" className="scroll-mt-24">
          <ContactMe />
        </section>
      </main>

      <Footer />
      <CustomDock />
    </div>
  );
}
