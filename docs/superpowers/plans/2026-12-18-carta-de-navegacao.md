# Carta de navegação Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Substituir o portfólio atual por uma carta náutica interativa, em que o visitante pilota um barco até ilhas com os projetos e a história do Luiz, com todo o conteúdo também em texto logo abaixo.

**Architecture:** Uma página Next.js. O conteúdo vem de `data/portfolio.ts` e é renderizado no servidor; o mapa é um componente cliente que reutiliza os mesmos componentes de conteúdo nos painéis. Física, mundo e acordes são funções puras em `lib/`; o Canvas 2D desenha mar, rastro, barco e bola; as ilhas são botões HTML com SVG.

**Tech Stack:** Next.js 16.1.1, React 19, TypeScript, Tailwind 4, Motion, next-themes. Só em desenvolvimento: Vitest e `@playwright/test` 1.65.2.

**Spec:** `docs/superpowers/specs/2026-12-18-carta-de-navegacao-design.md`

## Global Constraints

- Nenhuma dependência nova em `dependencies`.
- Interface em português do Brasil, em frases normais: sem rótulos em caixa alta, sem "→" em links, sem "·" separando dados.
- Nada de personagens, nomes, logos ou símbolos das obras ou do Corinthians. Nada de pergaminho, bege, caveira ou fonte de pirata.
- Nenhum número, cliente ou resultado inventado. Não citar a igreja nem integrantes do Escalados.
- Escalados sem link de código nem de demonstração. Drive Pro descrito como "em desenvolvimento" (o painel dele ainda está em construção).
- Cores: mar `#22B8C6` (dia) e `#07364F` (noite); águas rasas `#8FE3DE`/`#55CFD2` e `#16708A`/`#0D506C`; areia `#FFE7A3`; texto `#062B40` e `#F2FBFC`; superfície `#FFFFFF` e `#05202F`; ação `#D4264A` e `#FF7D8C`. Ilhas: Escalados `#FFB52E`, Society `#2F9E57`, Drive Pro `#E8449F`, estudos `#7A5FE0`, Experiência `#F2703A`, Trajetória `#0B1B3A`, Contato `#E63950`.
- Fonte única: Archivo, com eixo `wdth`. Terra em reto e largo; textos sobre água em itálico.
- O mapa nunca sequestra a rolagem. Contraste AA, alvos de 44 px, foco visível, de 360 px para cima.
- Ler `node_modules/next/dist/docs/` se existir; senão, a documentação oficial do Next 16.1, antes de usar API do Next.

## Review Focus

1. **Arrastar o dedo sobre o mapa no celular:** a página rola e o barco não muda de destino (Task 5).
2. **API do GitHub fora do ar ou no limite:** todo projeto mantém título, texto e links (Task 1).
3. **Voltar à aba após minutos em segundo plano:** o barco continua de onde parou, sem salto (Task 2, `dt` limitado).
4. **Girar o celular ou redimensionar no meio da viagem:** o barco segue visível e o canvas fica nítido (Task 5).
5. **Clicar em terra ou fora do mundo:** o barco aporta ou para na borda, sem ficar preso (Task 2).

## Arquivos

| Arquivo | Responsabilidade |
| --- | --- |
| `data/portfolio.ts` | Todo o conteúdo tipado; substitui os quatro arquivos de `data/` |
| `lib/github.ts` | Complemento do GitHub, com falha tolerada |
| `lib/voyage/physics.ts` | Movimento do barco e da bola |
| `lib/voyage/world.ts` | Tamanho do mundo, ilhas, câmera, bússola, zona lenta |
| `lib/chords.ts` | Transposição de acordes |
| `components/content/*` | Conteúdo usado no painel e na página |
| `components/voyage/*` | Mapa, canvas, ilhas, painel, bússola |
| `app/page.tsx`, `layout.tsx`, `globals.css`, `opengraph-image.tsx` | Página, tema, metadados |

---

### Task 1: Conteúdo e correção do GitHub

**Files:**
- Create: `data/portfolio.ts`, `vitest.config.mts`, `tests/unit/github.test.ts`, `tests/unit/portfolio.test.ts`
- Modify: `lib/github.ts:73-95`, `package.json` (scripts `test`: `vitest run`, `e2e`: `playwright test`)

**Interfaces:**
- Produces:

```ts
export type IslandId = "escalados" | "society" | "drive-pro" | "estudos" | "experiencia" | "trajetoria" | "contato";
export type Project = {
  id: string; island: IslandId; title: string; tagline: string;
  problem?: string; features: string[]; technologies: string[];
  link?: string; code?: string; video?: string; note?: string;
};
export const projects: Project[];
export const experience: { company: string; role: string; start: string; end: string; description: string; highlights: string[]; stack: string[] };
export const journey: { years: string; title: string; place: string }[];
export const skills: { category: string; items: string[] }[];
export const contacts: { email: string; linkedin: string; github: string };
// lib/github.ts
export function enrichProjects<T extends { code?: string }>(projects: T[]): Promise<(T & { github?: EnrichedProject })[]>;
```

- [ ] **Step 1:** Criar a branch `feat/carta-de-navegacao` e instalar `vitest` e `@playwright/test@1.65.2` com `npm i -D`. Configurar o alias `@` no Vitest.
- [ ] **Step 2:** Escrever os testes que falham.

```ts
// github.test.ts, com fetch substituído por vi.stubGlobal
it("mantém os dados locais quando a API responde 403", async () => {
  const p = { title: "X", code: "https://github.com/a/b" };
  expect(await enrichProjects([p])).toEqual([{ ...p, github: undefined }]);
});
it("mantém os dados locais quando a rede falha"); // fetch rejeita, mesma asserção
// portfolio.test.ts
it("Escalados vem primeiro e não tem links", () => {
  expect(projects[0]).toMatchObject({ id: "escalados" });
  expect(projects[0].link ?? projects[0].code).toBeUndefined();
});
it("Drive Pro avisa que está em desenvolvimento", () =>
  expect(projects.find(p => p.id === "drive-pro")!.note).toMatch(/em desenvolvimento/));
```

- [ ] **Step 3:** Rodar `npm test`. Esperado: FAIL.
- [ ] **Step 4:** Em `enrichProjects`, tratar a falha dentro de cada `map`, devolvendo o projeto com `github: undefined`.
- [ ] **Step 5:** Criar `data/portfolio.ts`. Experiência, skills, links, vídeos e datas são copiados dos arquivos atuais. Textos novos:
  - **Escalados**, "A escala do louvor no bolso". Problema: "Montar a escala do ministério todo mês, lidar com faltas e trocas e fazer cifra, letra e tom chegarem a cada músico." Recursos: escala mensal gerada e ajustada pelo líder; ausências, confirmações e trocas; repertório com cifra, letra e tom por ministro; avisos por notificação, e-mail e WhatsApp; modo de palco que funciona sem internet. Tecnologias: Next.js, TypeScript, Supabase, PostgreSQL, PWA.
  - **Society SaaS**, "Agenda online para donos de quadra". Problema: "O cliente reserva sozinho pelo link, sem instalar app, e o dono acompanha tudo em um painel." Recursos: reserva por página pública; sinal para segurar o horário; mensalistas; cancelamento com prazo configurável; várias unidades e quadras. Tecnologias: Next.js, TypeScript, Prisma, PostgreSQL.
  - **Drive Pro**, "Controle de ganhos para motoristas de aplicativo". Problema: "Saber quanto sobra de verdade depois do combustível." Recursos: cadastro de veículos com consumo; rotas com quilometragem, combustível e ganho bruto; login com cookies HttpOnly. Nota: "Em desenvolvimento: a API e o acesso estão prontos, e os painéis estão em construção."
  - **Cronômetro** e **Adivinhe o Número**: descrições atuais, ilha `estudos`.
  - **Trajetória**: 2018 a 2020, Técnico em Mecatrônica, Etec Rubens de Faria e Souza; 2024 a 2025, Desenvolvedor Full Stack, Flai; 2025 até hoje, Análise e Desenvolvimento de Sistemas, UniFacens.
- [ ] **Step 6:** Rodar `npm test`. Esperado: PASS. Commit: `feat: conteúdo único do portfólio e correção da falha do GitHub`.

### Task 2: Física, mundo e acordes

**Files:**
- Create: `lib/voyage/physics.ts`, `lib/voyage/world.ts`, `lib/chords.ts`
- Test: `tests/unit/physics.test.ts`, `tests/unit/world.test.ts`, `tests/unit/chords.test.ts`

**Interfaces:**
- Consumes: `IslandId`.
- Produces:

```ts
export type Vec = { x: number; y: number };
export type Boat = { pos: Vec; vel: Vec; heading: number };
export type Input = { throttle: number; turn: number; target: Vec | null };
export function stepBoat(boat: Boat, input: Input, dt: number, timeScale?: number): Boat;
export function stepBall(ball: { pos: Vec; vel: Vec }, boat: Boat, dt: number): { pos: Vec; vel: Vec };
export const WORLD: { width: 2400; height: 1500 };
export type Island = { id: IslandId; name: string; pos: Vec; radius: number; dock: Vec };
export const islands: Island[];
export const START: Vec;
export const GOAL: { pos: Vec; width: number; height: number };
export function resolveTarget(point: Vec): { target: Vec; island: IslandId | null };
export function islandInReach(pos: Vec): IslandId | null;
export function timeScaleAt(pos: Vec): number;           // 1 longe, 0.35 no centro da Trajetória
export function nextUnvisited(pos: Vec, visited: ReadonlySet<IslandId>): Island | null;
export function cameraFor(pos: Vec, view: { width: number; height: number }): Vec;
export function isGoal(ball: Vec): boolean;
// lib/chords.ts
export function transposeChord(chord: string, semitones: number): string;
```

- [ ] **Step 1:** Escrever os testes que falham, com estas asserções:
  - `stepBoat`: com destino a 400 unidades, chega a menos de 30 em até 10 s simulados e para; ao virar em velocidade, `vel` e `heading` divergem (derrapagem) e voltam a alinhar em 1,5 s; `dt = 120` dá o mesmo resultado que `dt = 0.05`; a posição nunca sai de `WORLD`.
  - `resolveTarget`: ponto dentro de uma ilha devolve `dock` e o `id`; ponto `{-50, 9999}` é limitado às bordas.
  - `islands`: os sete ids; nenhum par sobreposto; todo `dock` fora do raio de qualquer ilha e alcançado a partir de `START` em até 25 s; Escalados tem o maior raio; Trajetória é a mais distante de `START`.
  - `nextUnvisited`: devolve `null` com tudo visitado.
  - `isGoal`: verdadeiro no centro de `GOAL`, falso em `START`.
  - `transposeChord`: `("G",2)="A"`, `("B",1)="C"`, `("C",-1)="B"`, `("F#m7",1)="Gm7"`, `("D/F#",2)="E/G#"`, `("Bb",2)="C"`, `("G",12)="G"`.
- [ ] **Step 2:** Rodar `npm test`. Esperado: FAIL.
- [ ] **Step 3:** Implementar. Derrapagem: decompor `vel` em componente frontal e lateral em relação a `heading`, com atrito lateral menor que o de um trilho e maior que o frontal. `dt` limitado a 0,05. Ilhas não são sólidas para o barco em viagem; ele é empurrado suavemente para fora do raio, sem travar.
- [ ] **Step 4:** Rodar `npm test`. Esperado: PASS. Commit: `feat: física do barco, mundo e transposição de acordes`.

### Task 3: Base visual e página em texto

**Files:**
- Create: `components/content/{ProjectDetails,ExperienceDetails,JourneyDetails,ContactDetails,SkillsList,StageDemo}.tsx`, `components/TextVersion.tsx`, `components/ThemeToggle.tsx`, `playwright.config.ts`, `tests/e2e/content.spec.ts`
- Modify: `app/globals.css`, `app/layout.tsx`, `app/page.tsx`
- Delete: `components/{ContactMe,CustomDock,Education,Footer,Intro,Navbar,Projects,SectionHeading,Skills,Typewriter,WorkerExperience,brand-icons}.tsx`, `components/ui/{animated-theme-toggler,dock,meteors,reveal,separator,tooltip,button}.tsx`, `data/{education,projects,skills,workerExperience}Data.tsx`

**Interfaces:**
- Consumes: `data/portfolio.ts`, `enrichProjects`, `transposeChord`.
- Produces: `ProjectDetails({ project })`, `ExperienceDetails()`, `JourneyDetails()`, `ContactDetails({ subject?: string })`, `StageDemo()`; tokens CSS `--sea --shoal --shoal-2 --sand --paper --ink --action`; seção `id="texto"`.

- [ ] **Step 1:** Escrever `content.spec.ts`, que falha. O Playwright sobe `npm run build && npm start` na porta 3100, com projetos desktop e celular (360×740).
  - Sem JavaScript, a página mostra os cinco projetos, Flai, Etec, UniFacens e o e-mail.
  - O bloco do Escalados não tem `<a>`.
  - Em `StageDemo`, aumentar o tom duas vezes troca o primeiro acorde de `G` para `A`; "Letra" esconde os acordes.
  - O botão de tema alterna `data-theme` e persiste ao recarregar.
  - `scrollWidth <= innerWidth` em 360 px.
- [ ] **Step 2:** Rodar `npm run e2e`. Esperado: FAIL.
- [ ] **Step 3:** Trocar tokens e fontes: Archivo por `next/font/google`, com eixo `wdth` e estilos normal e itálico. Manter `next-themes`, agora com `enableSystem` e `defaultTheme="system"`.
- [ ] **Step 4:** Construir os componentes e `TextVersion`, na ordem Projetos, Experiência, Tecnologias, Trajetória, Contato. Projetos não são cards iguais: o Escalados ocupa a largura toda com a amostra de palco; Society e Drive Pro vêm com vídeo; os de estudo, em uma linha cada. Foto com `next/image` na Trajetória. Vídeos com `preload="none"`, tocando só quando visíveis, e parados com movimento reduzido. Drive Pro usa imagem estática.
- [ ] **Step 5:** `StageDemo` leva o aviso "Amostra do modo de palco, com música fictícia" e esta letra original, em G: "`[G]`Quando a noite `[D]`vem / `[Em]`tua luz me `[C]`guia / `[G]`sigo o teu `[D]`caminho / `[C]`até nascer o `[G]`dia".
- [ ] **Step 6:** Recomprimir o vídeo do Society com ffmpeg para MP4 H.264 de 1280 px, sem áudio, com menos de 2 MB, em `public/videos/society-saas.mp4`. Remover o `.webm`, `society-saas.png` e os SVGs padrão do Next, após confirmar com `grep` que não têm uso.
- [ ] **Step 7:** Rodar `npm run lint && npm test && npm run e2e`. Esperado: PASS. Commit: `feat: nova base visual e conteúdo em texto`.

### Task 4: Ilhas e cenário do mapa

**Files:**
- Create: `components/voyage/VoyageMap.tsx`, `components/voyage/IslandMark.tsx`, `components/voyage/drawSea.ts`
- Modify: `app/page.tsx`
- Test: `tests/e2e/map.spec.ts`

**Interfaces:**
- Consumes: tudo de `lib/voyage/*`.
- Produces: `VoyageMap({ panels: Record<IslandId, ReactNode> })`, com os painéis renderizados no servidor; `IslandMark({ island, discovered, visited, onSelect })`; `drawSea(ctx, scene: Scene): void`, em que `Scene = { camera: Vec; view: { width: number; height: number }; boat: Boat; trail: Vec[]; ball: Vec; ripple: "calma" | "ondas" | "brilho" | null; colors: Record<"sea" | "shoal" | "shoal2" | "sand" | "paper" | "ink" | "action", string> }`.

- [ ] **Step 1:** Escrever os testes que falham: o mapa tem `h1` "Luiz Silva", o link "Currículo em texto" leva a `#texto`, e há sete botões de ilha com nome acessível.
- [ ] **Step 2:** Desenhar o mar: linhas de profundidade em volta das ilhas, sondagens numéricas em itálico, rosa dos ventos branca e a estrela-guia em forma de cruz, fixa e sem texto. Densidade por `devicePixelRatio`, limitada a 2.
- [ ] **Step 3:** Desenhar as sete ilhas em SVG, conforme a tabela da spec: barras de som, quadra com gol em `GOAL`, quarteirões, duas ilhotas, porto, anéis concêntricos, farol. O contorno se desenha por `stroke-dashoffset` na descoberta, junto com a cor da ilha; a visita finca uma bandeira.
- [ ] **Step 4:** Sobrepor ao mapa o título e o texto "Desenvolvedor full stack. Crio sistemas web e mobile, da conversa com o cliente até o ar.", mais "Currículo em texto" e o tema. O bloco some ao zarpar e volta em `START`; nome e links continuam na barra do topo.
- [ ] **Step 5:** Rodar `npm run e2e`, capturar 360, 768 e 1440 px nos dois temas e corrigir sobreposições. Commit: `feat: carta náutica com as ilhas`.

### Task 5: Pilotar, descobrir e aportar

**Files:**
- Create: `components/voyage/useVoyage.ts`, `components/voyage/IslandPanel.tsx`, `components/voyage/Compass.tsx`
- Modify: `components/voyage/VoyageMap.tsx`, `components/voyage/drawSea.ts`
- Test: `tests/e2e/voyage.spec.ts`

**Interfaces:**
- Produces: `useVoyage(): { open: IslandId | null; visited: ReadonlySet<IslandId>; discovered: ReadonlySet<IslandId>; sailTo(id: IslandId, openNow?: boolean): void; close(): void; bind: {...} }`. O estado por quadro fica em refs, sem renderizar o React a cada quadro. O mapa expõe `data-boat="x,y"`, atualizado no máximo 4 vezes por segundo, para os testes.

- [ ] **Step 1:** Escrever os testes que falham:
  - Clicar numa ilha move o barco e abre o painel dela; Esc fecha e devolve o foco ao botão.
  - Tab e Enter abrem na hora, antes de o barco chegar.
  - Setas movem o barco só com o mapa em foco; fora dele, a página rola.
  - No celular, arrastar 300 px rola a página e não altera o destino; um toque curto altera.
  - Redimensionar de 740×360 para 360×740 mantém o barco dentro da tela.
  - Com movimento reduzido, o barco está na ilha em até 200 ms.
  - Clicar na bússola leva a uma ilha não visitada; com as sete visitadas, ela aponta para o Contato.
- [ ] **Step 2:** Implementar o laço com `requestAnimationFrame`, pausado por `IntersectionObserver` e `visibilitychange`. `touch-action: pan-y`; toque é deslocamento menor que 10 px.
- [ ] **Step 3:** `IslandPanel` é um `<dialog>` não modal, lateral a partir de 768 px e vindo de baixo no celular, com altura máxima de 75% e rolagem própria. Pilotar para longe fecha o painel.
- [ ] **Step 4:** Criar `components/voyage/IntroDialog.tsx`, `IntroDialog({ open, onStart, onSkip })`, com os textos da prévia. Testes: aparece na primeira visita e não na segunda; "Zarpar" põe o foco no mapa e as setas já pilotam; "Prefiro o currículo em texto" leva a `#texto`; "Como navegar" reabre; sem `localStorage`, nada quebra.
- [ ] **Step 5:** Abertura única de até 1,6 s: a carta se desenha e o barco zarpa. Qualquer interação a encerra.
- [ ] **Step 6:** Rodar `npm run e2e`. Esperado: PASS. Commit: `feat: pilotar o barco e aportar nas ilhas`.

### Task 6: As referências

**Files:**
- Create: `components/content/ArrivalQuestion.tsx`
- Modify: `components/voyage/{useVoyage,VoyageMap,drawSea}`, `components/content/ContactDetails.tsx`
- Test: `tests/e2e/details.spec.ts`

- [ ] **Step 1:** Escrever os testes que falham:
  - No painel Contato, os três contatos aparecem antes de qualquer resposta. "Tenho uma vaga" define o assunto do `mailto:` como "Vaga para desenvolvedor"; "Tenho uma ideia", como "Quero tirar uma ideia do papel"; "Vim olhar", como "Vi seu portfólio".
  - Perto da Trajetória, o mapa mostra um ano entre 2018 e o atual, que muda conforme a distância.
  - Com a bola no gol, aparece "Gol!" em uma região `role="status"`.
- [ ] **Step 2:** Implementar a pergunta "O que te trouxe aqui?" e as reações da água: vaga gera `ondas`, ideia gera `brilho`, vim olhar gera `calma`.
- [ ] **Step 3:** Implementar a zona lenta com `timeScaleAt`, o rastro curvo e os anos passando. Enquanto o visitante só segue para um destino, a viagem na zona lenta não passa de 4 s.
- [ ] **Step 4:** Implementar a bola e o gol. A bola volta ao lugar após o gol ou se encalhar na borda.
- [ ] **Step 5:** Rodar `npm run e2e`. Esperado: PASS. Commit: `feat: água que reage, tempo lento e bola escondida`.

### Task 7: Compartilhamento e verificação final

**Files:**
- Create: `app/opengraph-image.tsx`
- Modify: `app/layout.tsx`, `README.md`

- [ ] **Step 1:** Título "Luiz Silva, desenvolvedor full stack"; descrição "Sistemas web e mobile, da conversa com o cliente até o ar. Explore os projetos em uma carta de navegação." Imagem 1200×630 com nome, barco e ilhas. `themeColor` `#22b8c6` e `#07364f`. README com descrição real e comandos.
- [ ] **Step 2:** Rodar `npm run lint && npm test && npm run build && npm run e2e`. Esperado: tudo PASS.
- [ ] **Step 3:** Conferir em capturas de 360, 768 e 1440 px, nos dois temas: início, cada painel e página em texto. Medir contraste de texto e da cor de ação e verificar o console sem erros.
- [ ] **Step 4:** Conferir com `grep` que não restaram imports mortos e remover dependências sem uso de `package.json`. Rodar o Step 2 de novo.
- [ ] **Step 5:** Commit: `feat: metadados e ajustes finais`. Sem push nem deploy, que dependem do Luiz.
