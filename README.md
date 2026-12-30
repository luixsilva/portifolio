# Portfólio de Luiz Silva

Um portfólio em preto e branco com uma malha de pontos que muda de forma a cada projeto.

- `/`: apresentação, lista de projetos e contato
- `/projetos`: os projetos em detalhe
- `/mapa`: a carta de navegação, em que o visitante pilota um barco até as ilhas

Feito com Next.js 16, React 19, TypeScript, Tailwind CSS 4, WebGL (pontos) e Canvas 2D (mapa), sem bibliotecas de animação.

## Rodar

```bash
npm install
npm run dev
```

`GITHUB_TOKEN` é opcional e só aumenta o limite de consultas à API do GitHub. Sem ele, ou com a API fora do ar, o site usa os dados locais.

## Onde mexer

| Caminho | O que tem |
| --- | --- |
| `data/portfolio.ts` | Todo o conteúdo: projetos, experiência, trajetória e contatos |
| `lib/points/` | Formas dos pontos, shaders e desenho em WebGL |
| `components/site/` | Partes da apresentação e dos projetos |
| `lib/voyage/` | Ilhas, Red Line, Grand Line e física do barco e da bola |
| `components/voyage/` | Mapa, desenho no canvas, painel, bússola e instruções |
| `components/content/` | Conteúdo mostrado nas ilhas |

## Testes

```bash
npx playwright install chromium   # só na primeira vez
npm test        # unitários (Vitest)
npm run e2e     # navegador (Playwright, com build de produção)
npm run lint
```
