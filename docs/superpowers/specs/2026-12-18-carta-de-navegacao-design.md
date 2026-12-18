# Portfólio "Carta de navegação": design

## Intenção

Trocar o visual de template por um portfólio interativo e memorável, que funcione para **recrutadores** e para **potenciais clientes**. O visitante pilota um barco por uma carta náutica em que cada ilha é uma parte da história do Luiz.

## Objetivos

1. Causar impacto nos primeiros segundos, com algo que se mexe quando a pessoa mexe.
2. Deixar claro, sem interação nenhuma, quem é o Luiz, o que ele faz e como falar com ele.
3. Destacar produtos reais. O Escalados entra como projeto principal.
4. Ter a personalidade do Luiz sem virar site de fã.

## Não objetivos

- Blog, CMS, painel administrativo, versão em inglês, formulário de contato.
- Som, 3D ou multiplayer.

## Antiobjetivos

- **Esconder informação atrás do jogo.** Tudo o que está nas ilhas também está em texto na página.
- **Copiar obras.** Nada de personagens, nomes, logos ou símbolos de One Piece, Hunter x Hunter, Interestelar ou Corinthians.
- **Cara de mapa do tesouro.** Sem pergaminho, papel bege, caveira ou fonte de pirata.
- **Inventar.** Nenhum número, cliente ou resultado que não venha do Luiz ou do código.

## Abordagens consideradas

| Abordagem | Troca |
| --- | --- |
| **Carta de navegação (escolhida pelo Luiz, "misturando o resto")** | A mais memorável; dá mais trabalho e exige cuidado no celular |
| Teste da água | Fala direto com cada público; o impacto fica só na abertura |
| Dilatação do tempo | Cinematográfica e simples; tema espacial é comum |

## Decidido pelo Luiz

- Conceito da carta de navegação, misturando elementos dos outros.
- Interativo e atraente tanto para recrutadores como para clientes.
- Mecatrônica não é o conceito; aparece só como parte da trajetória.
- O Escalados entra no portfólio.
- Referências: One Piece, Hunter x Hunter, Interestelar, Corinthians, carros, tecnologia, fé cristã.

Todo o restante deste documento é proposta minha, para ele corrigir.

## A página

Uma página só. O mapa ocupa a primeira tela e o conteúdo completo vem logo abaixo.

```
+--------------------------------------------------+
| Luiz Silva                 Currículo em texto  ◐ |
| Desenvolvedor full stack.                        |
| Crio sistemas web e mobile,       ✦              |
| da conversa com o cliente                        |
| até o ar.            [Escalados]                 |
|                                    [Society]     |
|              ⛵- - -                              |
|   [Experiência]          [Drive Pro]             |
|                                     [Contato]    |
|  (bússola)                          [Trajetória] |
+--------------------------------------------------+
| Projetos > Experiência > Tecnologias >           |
| Trajetória > Contato           (texto completo)  |
+--------------------------------------------------+
```

"Currículo em texto" rola até o conteúdo. A rolagem normal da página nunca é sequestrada pelo mapa.

### Navegar

- **Mouse ou toque:** clicar no mar define o destino e o barco vai até lá.
- **Teclado:** setas ou WASD pilotam quando o mapa está em foco. Tab percorre as ilhas, que são botões de verdade; Enter leva até a ilha e abre o conteúdo na hora.
- **Barco:** tem peso, inércia e derrapa nas curvas, como um carro. Deixa rastro na água.
- **Descoberta:** as ilhas próximas do início já aparecem desenhadas; as distantes mostram só o nome, e o contorno se desenha quando o barco chega perto.
- **Bússola:** aponta para a próxima ilha não visitada. Clicar nela leva o barco até lá.
- **Instruções (pedido do Luiz):** na primeira visita, uma janela "Pegue o leme" explica como escolher um destino, pilotar com as setas (só em aparelhos com teclado) e seguir a bússola. Tem os botões "Zarpar" e "Prefiro o currículo em texto", e reabre por "Como navegar" no topo. Não aparece de novo em visitas seguintes.
- **Chegada:** abre um painel com o conteúdo, lateral no computador e vindo de baixo no celular. Fecha com Esc, botão ou voltando ao mar.

### Ilhas

| Ilha | Forma | Conteúdo |
| --- | --- | --- |
| Escalados (a maior) | Barras de som que formam o relevo | Projeto principal |
| Society SaaS | Uma quadra | Agendamento para donos de quadra |
| Drive Pro | Ruas e quarteirões | Gestão para motoristas de aplicativo |
| Cronômetro e Adivinhe o Número | Duas ilhotas juntas | Projetos de estudo, com menos destaque |
| Experiência | Um porto | Flai, fevereiro de 2024 a dezembro de 2025 |
| Trajetória | Anéis concêntricos, longe das outras | Mecatrônica (2018 a 2020), Flai, UniFacens |
| Contato | Um farol | E-mail, LinkedIn, GitHub |

### Onde entra o resto

- **Hunter x Hunter:** ao aportar no Contato, uma pergunta curta ("O que te trouxe aqui?") com três respostas: tenho uma vaga, tenho uma ideia, vim olhar. A água em volta reage de um jeito diferente a cada uma, e o assunto do e-mail já vem preenchido. Os três contatos ficam visíveis sem responder.
- **Interestelar:** perto da Trajetória o tempo desacelera. O barco fica lento, o rastro se curva, e os anos passam de 2018 até hoje.
- **Corinthians:** uma bola preta e branca fica escondida boiando no mapa, e o barco pode chutá-la para o gol na ilha Society.
- **Fé:** uma estrela-guia fixa no céu do mapa, em forma discreta de cruz, sem texto. Não entra versículo, a menos que o Luiz queira.

## Visual

A base é a linguagem das cartas náuticas modernas, não a de mapas antigos: linhas de profundidade, sondagens numéricas, rosa dos ventos.

- **Cores** (o Luiz pediu para sair do preto e branco): mar `#22B8C6` (dia) e `#07364F` (noite); águas rasas `#8FE3DE`/`#55CFD2` e `#16708A`/`#0D506C`; areia `#FFE7A3`; texto `#062B40` e `#F2FBFC`; superfície `#FFFFFF` e `#05202F`; ação `#D4264A` e `#FF7D8C`. Ilhas: Escalados `#FFB52E`, Society `#2F9E57`, Drive Pro `#E8449F`, estudos `#7A5FE0`, Experiência `#F2703A`, Trajetória `#0B1B3A`, Contato `#E63950`. A ilha ganha cor ao ser descoberta e uma bandeira ao ser visitada.
- **Tipografia:** Archivo, uma família só, com eixo de largura. Seguindo a convenção das cartas, nomes em terra são retos e largos, e textos sobre a água são itálicos.
- **Movimento:** uma única abertura, com a carta se desenhando e o barco partindo. O resto só se mexe em resposta ao visitante.
- **Saem:** meteoros, terminal, máquina de escrever, gradientes, badges flutuantes, dock, janela falsa e o bloco de números.
- **Foto:** a atual, de terno, na seção Trajetória e no painel dela.

## Conteúdo

- **Escalados:** "A escala do louvor no bolso". Gera e ajusta a escala mensal, trata ausências e trocas, guarda repertório com cifra e tom, avisa por notificação, e-mail e WhatsApp, e tem um modo de palco que funciona sem internet. Next.js, TypeScript, Supabase, PostgreSQL, PWA.
  - O repositório é privado e o app exige login, então não há links de código nem de demonstração.
  - No lugar, uma **amostra interativa do modo de palco**: o visitante troca entre cifra e letra e muda o tom, e os acordes se transpõem na hora. Usa uma letra curta original e dados fictícios, e é identificada como amostra. As capturas existentes dos testes estão vazias demais para servir de vitrine.
  - O nome da igreja e dados de integrantes não aparecem.
- **Projetos com descrição própria:** problema, o que faz, tecnologias. O texto vem do portfólio e do código de cada projeto. O GitHub só complementa.
- **Demais textos:** experiência, tecnologias e formação mantêm os fatos atuais.

## Como funciona

- Mantém Next.js, Tailwind, Motion e next-themes. Nenhuma biblioteca nova em produção.
- Conteúdo renderizado no servidor, a partir de uma fonte única em `data/` usada pelo mapa e pelo texto.
- Mar, rastro e sondagens em Canvas 2D; ilhas em SVG dentro de botões HTML. A física fica em funções puras, separadas do desenho.
- A animação pausa quando o mapa sai da tela ou a aba fica oculta.
- **Correção em `lib/github.ts`:** quando a API falha, o projeto mantém todos os dados locais.
- Vídeos carregam só quando necessários. O do Society (8,4 MB) é recomprimido, e a foto é otimizada.
- Metadados e imagem de compartilhamento novos.

## Restrições e critérios de pronto

- Funciona de 360 px a telas largas, nos dois temas.
- Com `prefers-reduced-motion`, o barco vai direto à ilha e não há abertura animada.
- Sem JavaScript, o conteúdo em texto continua completo.
- Teclado em tudo, foco visível, contraste AA, alvos de 44 px.
- Lint e build passam. Navegação, painéis, temas e falha da API do GitHub verificados no navegador.

## Fica com quem constrói

Posição exata das ilhas, ajuste fino da física, traço dos desenhos, redação final dentro dos fatos acima e divisão dos componentes.
