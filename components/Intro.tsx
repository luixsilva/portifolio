"use client";

import Image from "next/image";
import { ArrowDown, Github, Linkedin, Mail } from "lucide-react";
import { motion, useReducedMotion, type Variants } from "motion/react";

import Typewriter from "@/components/Typewriter";
import { Button } from "@/components/ui/button";
import { NodeIcon, ReactIcon, TypeScriptIcon } from "@/components/brand-icons";

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98];

const ROLES = [
  "Desenvolvedor Full Stack",
  "React & React Native",
  "Node.js & NestJS",
  "Entusiasta de UI/UX",
];

const STATS = [
  { value: "+2", label: "anos de experiência" },
  { value: "+13", label: "tecnologias" },
  { value: "+2", label: "projetos entregues" },
];

const FLOATING_BADGES = [
  {
    icon: ReactIcon,
    label: "React",
    className: "left-0 top-6 sm:-left-6",
    animation: { y: [-6, 6, -6] },
  },
  {
    icon: TypeScriptIcon,
    label: "TypeScript",
    className: "right-0 top-1/3 sm:-right-8",
    animation: { y: [6, -6, 6] },
  },
  {
    icon: NodeIcon,
    label: "Node.js",
    className: "bottom-6 left-8",
    animation: { y: [-4, 8, -4] },
  },
];

export default function Intro() {
  const reduce = useReducedMotion();

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
  };

  const item: Variants = {
    hidden: { opacity: 0, y: reduce ? 0 : 24 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.55, ease: EASE },
    },
  };

  return (
    <section
      id="inicio"
      aria-label="Apresentação"
      className="flex scroll-mt-24 flex-col gap-12 md:flex-row md:items-center md:justify-between"
    >
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="flex max-w-xl flex-col gap-6"
      >
        <motion.div variants={item} className="flex flex-wrap items-center gap-3">
          <p className="font-mono text-sm text-primary">
            <span className="text-muted-foreground">{"~/luiz "}</span>
            <span className="text-muted-foreground">❯</span>{" "}
            <span className="font-semibold">full-stack</span>
          </p>
          <span className="inline-flex items-center gap-2 rounded-full border border-status/40 bg-status/10 px-3 py-1 text-xs font-medium text-status">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-status opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-status" />
            </span>
            Disponível para oportunidades
          </span>
        </motion.div>

        <motion.h1
          variants={item}
          className="font-display text-5xl font-bold tracking-tight sm:text-6xl"
        >
          Luiz{" "}
          <span className="bg-gradient-to-r from-primary to-status bg-clip-text text-transparent">
            Silva
          </span>
        </motion.h1>

        <motion.p
          variants={item}
          className="font-mono text-base text-muted-foreground sm:text-lg"
        >
          <span className="text-primary">&gt;</span>{" "}
          <Typewriter words={ROLES} className="text-foreground" />
        </motion.p>

        <motion.p
          variants={item}
          className="text-base leading-relaxed text-muted-foreground"
        >
          Crio aplicações web e mobile robustas com JavaScript e TypeScript —
          React, React Native, Next.js, Node.js e NestJS. Foco em código limpo,
          boas práticas e experiência do usuário.
        </motion.p>

        <motion.div variants={item} className="flex flex-wrap gap-3">
          <Button asChild size="lg" className="gap-2">
            <a href="#projetos">
              Ver projetos
              <ArrowDown className="size-4" />
            </a>
          </Button>
          <Button asChild size="lg" variant="outline" className="gap-2">
            <a href="#contato">Vamos conversar</a>
          </Button>
        </motion.div>

        <motion.div
          variants={item}
          className="flex flex-wrap gap-6 border-t border-border pt-6"
        >
          {STATS.map((stat) => (
            <div key={stat.label} className="flex flex-col">
              <span className="font-display text-2xl font-bold text-primary">
                {stat.value}
              </span>
              <span className="text-sm text-muted-foreground">{stat.label}</span>
            </div>
          ))}
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: reduce ? 1 : 0.94, y: reduce ? 0 : 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.25, ease: EASE }}
        className="relative mx-auto shrink-0"
      >
        <div
          aria-hidden="true"
          className="absolute -inset-6 rounded-[2rem] bg-gradient-to-tr from-primary/30 via-transparent to-status/30 blur-2xl"
        />

        <div className="relative w-64 overflow-hidden rounded-2xl border border-border bg-card shadow-xl sm:w-72">
          <div className="flex items-center gap-1.5 border-b border-border bg-muted px-3 py-2.5">
            <span className="size-2.5 rounded-full bg-status" />
            <span className="size-2.5 rounded-full bg-primary" />
            <span className="size-2.5 rounded-full bg-border" />
            <span className="ml-3 font-mono text-xs text-muted-foreground">
              luiz.ts
            </span>
          </div>

          <Image
            src="/images/foto-terno.png"
            alt="Foto de Luiz Silva vestindo terno"
            width={288}
            height={288}
            priority
            className="aspect-square w-full object-cover"
          />

          <div className="flex items-center justify-between border-t border-border bg-muted px-3 py-2">
            <span className="font-mono text-[11px] text-status">● online</span>
            <span className="font-mono text-[11px] text-muted-foreground">
              main ✓
            </span>
          </div>
        </div>

        {FLOATING_BADGES.map((badge) => (
          <motion.div
            key={badge.label}
            animate={reduce ? {} : badge.animation}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className={`absolute ${badge.className} flex items-center gap-1.5 rounded-full border border-border bg-card/90 px-3 py-1.5 font-mono text-xs shadow-lg backdrop-blur`}
          >
            <badge.icon className="size-4" />
            {badge.label}
          </motion.div>
        ))}
      </motion.div>

      <div className="hidden md:block" aria-hidden="true">
        <div className="flex flex-col items-center gap-3">
          <a
            href="https://github.com/luixsilva"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub de Luiz Silva"
            className="text-muted-foreground transition-colors hover:text-primary"
          >
            <Github className="size-5" />
          </a>
          <a
            href="https://www.linkedin.com/in/luiz-felipe-silva-59999a271/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn de Luiz Silva"
            className="text-muted-foreground transition-colors hover:text-primary"
          >
            <Linkedin className="size-5" />
          </a>
          <a
            href="mailto:felipeluiz75@outlook.com"
            aria-label="Enviar email para Luiz Silva"
            className="text-muted-foreground transition-colors hover:text-primary"
          >
            <Mail className="size-5" />
          </a>
          <span aria-hidden="true" className="h-20 w-px bg-border" />
        </div>
      </div>
    </section>
  );
}
