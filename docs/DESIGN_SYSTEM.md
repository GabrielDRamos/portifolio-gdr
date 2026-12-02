# Design System — portifolio-gdr

Diretrizes visuais para manter consistência, legibilidade e excelente experiência **Mobile-First** usando **Tailwind CSS v4**.

Referência visual: canvas de design no Claude — [Portfólio GDR — Redesign](https://claude.ai/artifact/EYCTYnLwaXB1xLWnhCyBda) (artboards Desktop 1440 e Mobile 390).

## Princípios (padrão valorizado por recrutadores)

- **Entender em segundos**: nome, cargo (**Desenvolvedor Fullstack**) e stack principal (**Angular · Spring Boot · React Native · PostgreSQL**) visíveis acima da dobra, sem precisar rolar.
- **Escaneável**: seções numeradas, títulos curtos, listas com marcador `→` e tags de tecnologia em cada experiência.
- **Contato sempre a um toque**: CTA de e-mail no hero, botão "Contato" fixo na navbar e bloco de contato ao final.
- **Leve e rápido**: movimento sutil e com propósito (ver [Movimento](#movimento)), sem imagens pesadas; o único elemento 3D (hero) é carregado sob demanda, fora do bundle inicial; site estático com Lighthouse alto.
- **Conteúdo real**: nada de números inventados — placeholders entre colchetes (`[Empresa]`) até serem preenchidos.

## Direção Visual

- **Estilo**: Editorial técnico escuro, com detalhes em fonte mono que remetem a código (`gabriel.dev`, `01 — Sobre`).
- **Tema**: Dark mode único.

| Token (`@theme`) | Valor | Uso |
| --- | --- | --- |
| `--color-canvas` | `#0b0b0d` | Fundo base |
| `--color-surface` | `#131316` | Cartões e superfícies elevadas |
| `--color-surface-2` | `#1c1c21` | Tags dentro de cartões |
| `--color-line` | `#24242a` | Bordas e divisórias |
| `--color-line-strong` | `#3f3f46` | Bordas de botões secundários e tags |
| `--color-ink` | `#f4f4f5` | Texto principal |
| `--color-ink-soft` | `#d4d4d8` | Texto de leitura |
| `--color-ink-muted` | `#a1a1aa` | Texto secundário / metadados |
| `--color-accent` | `#f5a524` | Acento único (âmbar): CTAs, foco, rótulos de seção |
| `--color-accent-strong` | `#ffb940` | Hover do CTA principal |
| `--color-online` | `#4ade80` | Indicador "disponível" / experiência atual |

## Tipografia

- **Display (títulos)**: `Space Grotesk` 600–700 (`font-display`).
- **Sans (UI e corpo)**: `Inter` 400–600 (`font-sans`).
- **Mono (metadados técnicos)**: `JetBrains Mono` 400–500 (`font-mono`).
- Comprimento de linha de leitura limitado a `max-w-xl` / `max-w-2xl`.

## Layout

- Container `max-w-6xl mx-auto`, padding `px-5` → `sm:px-8`.
- Seções separadas por `border-t border-line` e `py-16` → `md:py-24`.
- Alvos de toque mínimos de `44px` (`min-h-11`); CTAs principais com `48px` (`min-h-12`).

## Seções (nesta ordem)

1. **Navbar**: marca `gabriel.dev`, links Início / Sobre / Experiência / Formação / Projetos / Tecnologias (o link da seção visível fica destacado) e botão "Contato"; menu hambúrguer acessível no mobile (`aria-expanded`).
2. **Início (Hero)**: status de disponibilidade, saudação, cargo em destaque, resumo com as tecnologias em negrito, CTAs (contato, experiência, GitHub, LinkedIn) e, ao fundo, a rede 3D com as tecnologias da stack principal (ver [Movimento](#movimento)).
3. **01 — Sobre**: título de impacto, bio em dois parágrafos e grade de fatos rápidos (atuação, localização, status).
4. **02 — Experiência**: cartões com período, local, selo "Atual", cargo, empresa, conquistas e tags de stack.
5. **03 — Formação**: cartões de pós-graduação, graduação e certificações com nível, instituição e selo de status ("Concluída").
6. **04 — Projetos**: filtro pela tecnologia principal de cada projeto (Todos / Angular / Kotlin / React…) e cartões em formato de mini case study — tipo, ano, problema/solução, conquistas, stack e links de código/demo.
7. **05 — Tecnologias**: quatro grupos (Front-end, Back-end, Mobile, Ferramentas) com a tecnologia âncora em destaque.
8. **Contato + Footer**: chamada final com e-mail e rodapé enxuto.

A ordem segue o fluxo de leitura de um recrutador: quem é → contexto → onde já trabalhou → onde estudou → o que já construiu → detalhamento técnico → como falar com você.

## Acessibilidade & Movimento

- Contraste mínimo **WCAG AA** (todo texto ≥ 4.5:1 sobre o fundo).
- Link "Pular para o conteúdo" e foco visível por teclado (contorno âmbar).
- `prefers-reduced-motion: reduce` desativa a rolagem suave, o reveal e reduz todas as animações/transições ao estado final instantâneo (regra global em `styles.css`).

## Movimento

Animações de interface só com CSS (`transform`/`opacity`, propriedades explícitas — nunca `transition: all`). A única exceção é a rede 3D do hero (Three.js), descrita abaixo.

| Token / utilitário | Valor | Uso |
| --- | --- | --- |
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Entradas, hover e press (classe Tailwind `ease-out`) |
| `--ease-in` | `cubic-bezier(0.55, 0, 1, 0.45)` | Saídas curtas (fechar menu) |
| `ui-transition` | cor, borda, fundo, `translate`, `scale` · 200ms | Todo elemento interativo |
| `ui-press` | `scale: 0.97` em `:active` | Botões e links (feedback de toque) |
| `appReveal` (`RevealDirective`) | fade + 20px para cima · 700ms | Elementos ao entrar na viewport; `[revealDelay]` escalona irmãos (~80ms) |

- **Rolagem**: `scroll-behavior: smooth`, barra de progresso de leitura na navbar (scroll-driven animation, só onde há suporte) e link ativo da seção atual (scroll-spy).
- **Hero**: entrada escalonada no carregamento; indicador "online" com pulso suave.
- **Rede 3D da stack (hero)**: esfera de nós conectados (`StackNetworkComponent`, Three.js) que gira devagar e acompanha o mouse; os nós em âmbar grandes são a stack principal (`coreStack`) e os menores e mais apagados, as tecnologias de apoio (`supportingStack`); rótulos só em telas largas e pulsos de luz percorrem as conexões como requisições. O canvas ocupa a largura toda da janela (full-bleed, sem cortes na borda do container); no desktop a esfera é dimensionada para caber num espaço reservado à direita do texto (`[focus]`), e abaixo de `lg` vira fundo com máscara radial e 50% de opacidade, entra com fade após `@defer (on idle)` e usa as cores dos tokens. Pausa fora da tela ou com a aba oculta; com `prefers-reduced-motion` mostra um quadro estático; sem WebGL, simplesmente não aparece.
- **Projetos**: ao trocar o filtro, os cartões reentram escalonados.
- **Menu mobile**: `animate.enter` / `animate.leave` do Angular com classes `menu-enter`, `menu-leave`, `menu-item-enter` e `icon-swap`.
- **Hover**: cartões sobem 4px e reforçam a borda; setas `↗`/`→` deslocam levemente. Em telas touch o hover não dispara (Tailwind v4 usa `@media (hover: hover)`).
