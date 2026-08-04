export type SkillCategory = {
  category: string;
  icon: "frontend" | "backend" | "database" | "tools";
  skills: string[];
};

export const skillsByCategory: SkillCategory[] = [
  {
    category: "Frontend",
    icon: "frontend",
    skills: [
      "React",
      "Next.js",
      "React Native",
      "Expo",
      "TypeScript",
      "Electron",
    ],
  },
  {
    category: "Backend",
    icon: "backend",
    skills: ["Node.js", "NestJS", "Python", "Django", "DRF", "REST APIs"],
  },
  {
    category: "Banco de Dados",
    icon: "database",
    skills: ["PostgreSQL", "Prisma", "TypeORM"],
  },
  {
    category: "Infra & Ferramentas",
    icon: "tools",
    skills: ["Docker", "Git", "HttpOnly Cookies"],
  },
];
