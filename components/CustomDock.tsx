"use client";

import { ArrowUp, Github, Linkedin, Mail } from "lucide-react";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Dock, DockIcon } from "@/components/ui/dock";

const SOCIALS = [
  {
    name: "GitHub",
    href: "https://github.com/luixsilva",
    icon: Github,
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/luiz-felipe-silva-59999a271/",
    icon: Linkedin,
  },
  {
    name: "Email",
    href: "mailto:felipeluiz75@outlook.com",
    icon: Mail,
  },
];

export default function CustomDock() {
  return (
    <div className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2">
      <Dock
        orientation="horizontal"
        iconSize={44}
        iconMagnification={56}
        className="mt-0 rounded-full border-border/60 bg-card/80 px-3 shadow-lg shadow-black/10 backdrop-blur-md"
      >
        {SOCIALS.map((social) => (
          <DockIcon key={social.name}>
            <Tooltip>
              <TooltipTrigger asChild>
                <a
                  href={social.href}
                  target={social.href.startsWith("http") ? "_blank" : undefined}
                  rel={
                    social.href.startsWith("http")
                      ? "noopener noreferrer"
                      : undefined
                  }
                  aria-label={social.name}
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "icon" }),
                    "size-10 rounded-full"
                  )}
                >
                  <social.icon className="size-4" />
                </a>
              </TooltipTrigger>
              <TooltipContent side="top">
                <p>{social.name}</p>
              </TooltipContent>
            </Tooltip>
          </DockIcon>
        ))}

        <Separator orientation="vertical" className="h-8" />

        <DockIcon>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label="Voltar ao topo"
                onClick={() =>
                  window.scrollTo({ top: 0, behavior: "smooth" })
                }
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon" }),
                  "size-10 rounded-full"
                )}
              >
                <ArrowUp className="size-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top">
              <p>Voltar ao topo</p>
            </TooltipContent>
          </Tooltip>
        </DockIcon>
      </Dock>
    </div>
  );
}
