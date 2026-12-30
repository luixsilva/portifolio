# Portfólio de Luiz Silva

Um portfólio em forma de carta de navegação: o visitante pilota um barco até ilhas com projetos, experiência, trajetória e contato. Todo o conteúdo também está em texto logo abaixo do mapa.

Feito com Next.js 16, React 19, TypeScript, Tailwind CSS 4 e Canvas 2D.

## Rodar

```bash
npm install
npm run dev
```

`GITHUB_TOKEN` é opcional e só aumenta o limite de consultas à API do GitHub. Sem ele, ou com a API fora do ar, o site usa os dados locais.

## Onde mexer

| Caminho | O que tem |
| --- | --- |
| `data/portfolio.ts` | Todo o conteúdo: projetos, experiência, trajetória, tecnologias e contatos |
| `lib/voyage/` | Ilhas, Red Line, Grand Line e física do barco e da bola |
| `components/voyage/` | Mapa, desenho no canvas, painel, bússola e instruções |
| `components/content/` | Conteúdo mostrado nas ilhas e na página |

## Testes

```bash
npx playwright install chromium   # só na primeira vez
npm test        # unitários (Vitest)
npm run e2e     # navegador (Playwright, com build de produção)
npm run lint
```
