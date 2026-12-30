import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import Link from "next/link";

import Points from "@/components/site/Points";

import "./site.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });
const mono = JetBrains_Mono({ variable: "--font-mono-code", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Luiz Silva, desenvolvedor full stack",
  description: "Sistemas web e mobile, da conversa com o cliente até o ar.",
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

const navLink = "quiet code";

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth" className={`${archivo.variable} ${mono.variable}`}>
      <body>
        <Points />
        <header className="fixed inset-x-0 top-0 z-10 bg-linear-to-b from-black from-78% to-transparent px-edge py-3.5">
          <nav aria-label="Principal" className="flex items-center gap-x-[clamp(18px,3.2vw,52px)]">
            <Link href="/" className="quiet mr-auto text-2xl font-extrabold [font-stretch:72%] md:mr-7">
              LUIZ SILVA
            </Link>
            <Link href="/projetos" className={navLink}>
              <span aria-hidden="true" className="hidden text-muted md:inline">01/</span>Projetos
            </Link>
            <Link href="/#contato" className={navLink}>
              <span aria-hidden="true" className="hidden text-muted md:inline">02/</span>Contato
            </Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
