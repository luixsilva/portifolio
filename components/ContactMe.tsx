import { Github, Linkedin, Mail, Send } from "lucide-react";

import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/ui/reveal";

const CONTACTS = [
  {
    label: "Email",
    value: "felipeluiz75@outlook.com",
    href: "mailto:felipeluiz75@outlook.com",
    icon: Mail,
    cta: "Enviar email",
  },
  {
    label: "LinkedIn",
    value: "in/luiz-felipe-silva",
    href: "https://www.linkedin.com/in/luiz-felipe-silva-59999a271/",
    icon: Linkedin,
    cta: "Conectar",
  },
  {
    label: "GitHub",
    value: "github.com/luixsilva",
    href: "https://github.com/luixsilva",
    icon: Github,
    cta: "Ver código",
  },
];

export default function ContactMe() {
  return (
    <div className="flex flex-col gap-8">
      <SectionHeading
        label="contato"
        title="Vamos construir algo juntos?"
        description="Estou aberto a novas oportunidades, projetos e ideias. Me chame e respondo o mais rápido possível."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {CONTACTS.map((contact, index) => (
          <Reveal key={contact.label} delay={index * 0.08}>
            <a
              href={contact.href}
              target={contact.href.startsWith("http") ? "_blank" : undefined}
              rel={
                contact.href.startsWith("http")
                  ? "noopener noreferrer"
                  : undefined
              }
              className="group flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
                <contact.icon className="size-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium">{contact.label}</span>
                <span className="break-all font-mono text-xs text-muted-foreground">
                  {contact.value}
                </span>
              </div>
              <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                {contact.cta}
                <Send className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </a>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
