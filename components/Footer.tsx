import { Github, Linkedin, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-4 border-t border-border py-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-4 px-4 sm:flex-row sm:justify-between sm:px-8">
        <a
          href="#inicio"
          className="font-mono text-sm font-semibold text-primary"
        >
          &lt;luiz.dev /&gt;
        </a>

        <p className="text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Luiz Silva · Construído com React, Next.js
          e Tailwind CSS
        </p>

        <div className="flex items-center gap-3">
          <a
            href="https://github.com/luixsilva"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub de Luiz Silva"
            className="text-muted-foreground transition-colors hover:text-primary"
          >
            <Github className="size-4" />
          </a>
          <a
            href="https://www.linkedin.com/in/luiz-felipe-silva-59999a271/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn de Luiz Silva"
            className="text-muted-foreground transition-colors hover:text-primary"
          >
            <Linkedin className="size-4" />
          </a>
          <a
            href="mailto:felipeluiz75@outlook.com"
            aria-label="Enviar email para Luiz Silva"
            className="text-muted-foreground transition-colors hover:text-primary"
          >
            <Mail className="size-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
