# Portfólio "Pontos": design

## Intenção

O Luiz gostou da navegação e do mar, mas quer um portfólio mais sóbrio e profissional: design moderno, animações e alguns toques de brincadeira. O jogo deixa de ser a porta de entrada.

## Objetivos

1. Na primeira tela, deixar claro quem é o Luiz e o que ele faz.
2. Dar aos projetos uma página própria e o papel principal.
3. Ter um único efeito marcante: a malha de pontos que muda de forma.
4. Guardar a brincadeira para quem interage.

## Não objetivos

- Seções de experiência e trajetória na parte nova do site.
- Som, blog, CMS, versão em inglês, formulário de contato.
- Mudar o conteúdo ou o visual do mapa.

## Antiobjetivos

- **Copiar a referência.** Ela define a linguagem; formas, textos e estrutura são próprios.
- **Prender a rolagem ou fazer esperar.** Sem tela de carregamento.
- **Pontos por cima da leitura.** Atrás de texto corrido, eles escurecem.
- **Inventar.** Nenhum número, cliente ou resultado que não venha do Luiz ou do código.

## Abordagens consideradas

| Abordagem | Troca |
| --- | --- |
| **Malha de pontos em preto e branco (escolhida pelo Luiz na segunda prévia)** | Sóbria e marcante; depende de boas formas e de cuidado com a leitura |
| Plano-sequência no mar com cortes de trailer | Prototipada; o Luiz não gostou |
| Mapa filmado de cima | Reaproveita mais código; continua com cara de jogo |

## Decidido pelo Luiz

- O visual da segunda prévia, a partir de uma [referência do Dribbble](https://dribbble.com/shots/25115559-Web-Hero-for-Developer-Portfolio).
- Projetos em página separada.
- Sem experiência e sem trajetória.

O restante é proposta minha, para ele corrigir.

## Páginas

| Endereço | Conteúdo |
| --- | --- |
| `/` | Abertura, lista de projetos e contato |
| `/projetos` | Escalados, Society SaaS, Drive Pro e projetos de estudo |
| `/mapa` | O mapa atual, inclusive a Grand Line e o tesouro |

- **Início:** "Desenvolvedor / Full stack", com a segunda linha sendo digitada uma vez. Depois, os nomes dos projetos em letras enormes e cinza. Passar o mouse, focar ou rolar até um nome o deixa branco e transforma os pontos na forma dele. Clicar leva ao projeto em `/projetos`.
- **Projetos:** cada um abre com o nome em tela cheia ao lado da sua forma, seguido da demonstração, do problema, das funções, das tecnologias e dos links. No fim, um convite ao contato.
- **Contato:** "O que te trouxe aqui?", as três respostas, e-mail, LinkedIn e GitHub. A resposta preenche o assunto do e-mail, como hoje. O rodapé leva ao mapa.
- **Mapa:** os links para o currículo em texto passam a levar a `/`, com texto novo. As ilhas de experiência e trajetória continuam nele, então esses dados ficam em `data/portfolio.ts`.

## Formas dos pontos

| Parte | Forma |
| --- | --- |
| Abertura | Onda de anéis e esfera |
| Escalados | Barras de som pulsando |
| Society SaaS | Quadra com a bola quicando |
| Drive Pro | Carro na estrada |
| Projetos de estudo | Mar calmo |
| Contato | Barco no mar, que reage à resposta escolhida |

O mouse afasta os pontos, e um clique solta uma onda de choque.

## Visual

- **Cores:** preto `#000`, branco, cinza `#6a6a6a` só em títulos grandes e `#969696` em texto secundário. Cor, só nas telas dos projetos. Tema único; o botão claro/escuro fica no mapa.
- **Tipografia:** Archivo condensada e pesada nos títulos, Archivo normal nos textos, JetBrains Mono nos detalhes.
- **Estrutura:** linhas finas, cantos retos e muito espaço vazio.
- **Imagem de compartilhamento:** refeita nessa linguagem.

## Conteúdo

- **Escalados:** sem links e sem nome de igreja. O modo de palco segue identificado como amostra.
- **Drive Pro:** a tela de login aparece inteira, com o aviso de que os painéis estão em construção.
- Os textos vêm de `data/portfolio.ts`. O GitHub continua só complementando.

## Por dentro

- WebGL puro, sem biblioteca nova. Cerca de 34 mil pontos no computador e 15 mil no celular.
- As formas são funções puras, testadas sem navegador. O conteúdo é renderizado no servidor.
- O canvas permanece entre `/` e `/projetos`, para os pontos se transformarem também na troca de página.
- A animação pausa com a aba oculta. Sem WebGL, o fundo fica preto e o conteúdo continua completo.

## Critérios de pronto

- Funciona de 360 px a telas largas.
- Com `prefers-reduced-motion`, os pontos ficam parados e trocam de forma sem transição.
- Sem JavaScript, todo o conteúdo aparece.
- Teclado em tudo, foco visível, contraste AA, alvos de 44 px.
- Os testes do mapa passam em `/mapa`, com testes novos para as duas páginas.
- Lint, testes e build passam, e a página é conferida em computador e celular.

## Antes de começar

A Grand Line entra em um commit próprio em `feat/grand-line`. Este trabalho segue no branch `feat/pontos`.

## Fica com quem constrói

Ajuste fino das formas, do ritmo e dos tamanhos, e divisão dos componentes.
