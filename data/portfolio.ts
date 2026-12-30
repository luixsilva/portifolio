export type IslandId =
  | "escalados"
  | "society"
  | "drive-pro"
  | "estudos"
  | "experiencia"
  | "trajetoria"
  | "contato"
  | "tesouro";

export type Project = {
  id: string;
  island: IslandId;
  title: string;
  tagline: string;
  problem?: string;
  features: string[];
  technologies: string[];
  link?: string;
  code?: string;
  video?: string;
  image?: string;
  note?: string;
};

export const projects: Project[] = [
  {
    // Repositório privado e app com login: sem links de propósito.
    id: "escalados",
    island: "escalados",
    title: "Escalados",
    tagline: "A escala do louvor no bolso.",
    problem:
      "Montar a escala do ministério todo mês, lidar com faltas e trocas e fazer cifra, letra e tom chegarem a cada músico.",
    features: [
      "Escala mensal gerada e ajustada pelo líder",
      "Ausências, confirmações e trocas",
      "Repertório com cifra, letra e tom por ministro",
      "Avisos por notificação, e-mail e WhatsApp",
      "Modo de palco que funciona sem internet",
    ],
    technologies: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "PWA"],
  },
  {
    id: "society",
    island: "society",
    title: "Society SaaS",
    tagline: "Agenda online para donos de quadra.",
    problem:
      "O cliente reserva sozinho pelo link, sem instalar app, e o dono acompanha tudo em um painel.",
    features: [
      "Reserva por página pública",
      "Sinal para segurar o horário",
      "Mensalistas e cancelamento com prazo configurável",
      "Várias unidades e quadras",
    ],
    technologies: ["Next.js", "TypeScript", "Prisma", "PostgreSQL"],
    link: "https://society-saas-project.vercel.app",
    code: "https://github.com/luixsilva/society-saas-project",
    video: "/videos/society-saas.mp4",
    image: "/images/society-saas.jpg",
  },
  {
    id: "drive-pro",
    island: "drive-pro",
    title: "Drive Pro",
    tagline: "Controle de ganhos para motoristas de aplicativo.",
    problem: "Saber quanto sobra de verdade depois do combustível.",
    features: [
      "Cadastro de veículos com consumo",
      "Rotas com quilometragem, combustível e ganho bruto",
      "Login com cookies HttpOnly",
    ],
    technologies: ["React", "TypeScript", "Python", "Django", "DRF"],
    link: "https://delivery-profit-frontend.vercel.app/",
    code: "https://github.com/luixsilva/delivery-profit-frontend",
    image: "/images/drive-pro.jpg",
    note: "Em desenvolvimento: a API e o acesso estão prontos, e os painéis estão em construção.",
  },
  {
    id: "cronometro",
    island: "estudos",
    title: "Cronômetro",
    tagline: "Um cronômetro simples.",
    features: [],
    technologies: ["Next.js", "TypeScript"],
    link: "https://cronometro-one-phi.vercel.app/",
    code: "https://github.com/luixsilva/cronometro",
  },
  {
    id: "adivinhe",
    island: "estudos",
    title: "Adivinhe o Número",
    tagline: "Um jogo simples de adivinhar o número.",
    features: [],
    technologies: ["JavaScript", "HTML", "CSS"],
    link: "https://js-game-seven.vercel.app",
    code: "https://github.com/luixsilva/JS-game",
  },
];

export const experience = {
  company: "Flai Informática e Administração",
  role: "Desenvolvedor Full Stack",
  start: "fevereiro de 2024",
  end: "dezembro de 2025",
  description:
    "Atuação em todo o ciclo de vida de sistemas web e mobile, do levantamento de requisitos à entrega, com contato direto com clientes.",
  highlights: [
    "Aplicações web com React, Next.js e TypeScript",
    "Aplicativos mobile offline-first em React Native e Expo",
    "APIs com Node.js e Python (Django/DRF), integrações e automações",
    "Autenticação com cookies HttpOnly e persistência com PostgreSQL e Prisma",
  ],
  stack: ["React", "Next.js", "React Native", "Node.js", "Django", "PostgreSQL"],
};

export const journey = [
  { years: "2018 a 2020", title: "Técnico em Mecatrônica", place: "Etec Rubens de Faria e Souza" },
  { years: "2024 a 2025", title: "Desenvolvedor Full Stack", place: "Flai Informática e Administração" },
  { years: "2025 até hoje", title: "Análise e Desenvolvimento de Sistemas", place: "UniFacens" },
];

export const skills = [
  { category: "Frontend", items: ["React", "Next.js", "React Native", "Expo", "TypeScript", "Electron"] },
  { category: "Backend", items: ["Node.js", "NestJS", "Python", "Django", "DRF", "REST APIs"] },
  { category: "Banco de dados", items: ["PostgreSQL", "Prisma", "TypeORM"] },
  { category: "Infra e ferramentas", items: ["Docker", "Git", "Cookies HttpOnly"] },
];

export const contacts = {
  email: "felipeluiz75@outlook.com",
  linkedin: "https://www.linkedin.com/in/luiz-felipe-silva-59999a271/",
  github: "https://github.com/luixsilva",
};
