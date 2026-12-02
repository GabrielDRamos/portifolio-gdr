# Design System — portifolio-gdr

Diretrizes visuais para manter consistência, legibilidade e uma boa experiência **Mobile-First** usando **Tailwind CSS v4**.

Referência visual: canvas de design no Claude — [Portfólio GDR — Redesign](https://claude.ai/artifact/EYCTYnLwaXB1xLWnhCyBda) (artboards Desktop 1440 e Mobile 390).

## Princípios

- **Entender em segundos**: nome, cargo (**Desenvolvedor Fullstack**) e especialidade (**Java, Spring Boot e Angular**) visíveis acima da dobra, com acesso direto a projetos e currículo.
- **Escaneável**: seções numeradas, títulos curtos, listas com marcador `→` e tags de tecnologia em cada experiência e projeto.
- **Contato sempre a um toque**: botão "Contato" fixo na navegação e bloco de contato ao final, com e-mail e opção de copiar o endereço.
- **Leve**: movimento sutil e com propósito (ver [Movimento](#movimento)); o 3D é opcional e carregado sob demanda, fora do bundle inicial; o HTML inicial já traz o conteúdo (prerender).
- **Conteúdo real**: nada de números, links ou resultados inventados. Sem informação confiável, o bloco é omitido; imagens de exemplo são identificadas como ilustrativas.

## Direção Visual

- **Estilo**: editorial técnico escuro, com detalhes em fonte mono que remetem a código (`gabriel.dev`, `01 — Projetos`).
- **Tema**: dark mode único.

| Token (`@theme`) | Valor | Uso |
| --- | --- | --- |
| `--color-canvas` | `#0b0b0d` | Fundo base |
| `--color-surface` | `#131316` | Cartões e superfícies elevadas |
| `--color-surface-2` | `#1c1c21` | Tags e quadros de mídia dentro de cartões |
| `--color-line` | `#24242a` | Bordas e divisórias |
| `--color-line-strong` | `#3f3f46` | Bordas de botões secundários e tags |
| `--color-ink` | `#f4f4f5` | Texto principal |
| `--color-ink-soft` | `#d4d4d8` | Texto de leitura |
| `--color-ink-muted` | `#a1a1aa` | Texto secundário / metadados |
| `--color-accent` | `#f5a524` | Acento único (âmbar): CTAs, foco, rótulos de seção, etapa ativa da demonstração |
| `--color-accent-strong` | `#ffb940` | Hover do CTA principal |
| `--color-online` | `#4ade80` | Selo "Atual" na experiência e status "Concluída" na formação |

## Tipografia

- **Display (títulos)**: `Space Grotesk` 600–700 (`font-display`).
- **Sans (UI e corpo)**: `Inter` 400–600 (`font-sans`).
- **Mono (metadados técnicos)**: `JetBrains Mono` 400–500 (`font-mono`).
- Comprimento de linha de leitura limitado a `max-w-xl` / `max-w-2xl`.

## Layout

- Container `max-w-6xl mx-auto` (detalhe de projeto: `max-w-4xl`), padding `px-5` → `sm:px-8`.
- Seções separadas por `border-t border-line` e `py-16` → `md:py-24`.
- Alvos de toque mínimos de `44px` (`min-h-11`); CTAs principais com `48px` (`min-h-12`).
- Mídias em quadro de proporção fixa 16:10, com espaço reservado antes do carregamento.

## Seções (nesta ordem)

1. **Navegação**: marca `gabriel.dev`, links Projetos / Experiência / Sobre / Formação / Tecnologias (o link da seção visível fica destacado), "Currículo ↗" (abre o PDF, só quando configurado) e botão "Contato"; menu móvel opaco com `aria-expanded` e `aria-controls`.
2. **Início (hero)**: saudação, cargo como `h1`, especialidade, resumo com as tecnologias em negrito, CTAs "Ver projetos" e "Baixar currículo" (ou "Ver experiência" sem currículo), GitHub e LinkedIn. No desktop, a demonstração de arquitetura fica à direita; no celular, logo abaixo do texto.
3. **01 — Projetos**: filtro pela tecnologia principal (Todos + opções derivadas dos projetos publicados, com `aria-pressed` e anúncio da quantidade exibida), grupos "Destaques" e "Outros projetos" (títulos de grupos vazios ficam ocultos) e cards com prévia, tipo, ano, contribuição, tecnologias e links. Cada card leva ao detalhe `/projetos/<slug>`.
4. **02 — Experiência**: cartões com período, local, selo "Atual", cargo, empresa, conquistas e tags de stack.
5. **03 — Sobre**: título, bio e grade de fatos rápidos.
6. **04 — Formação**: pós-graduação, graduação e cursos, com nível, instituição e status.
7. **05 — Tecnologias**: quatro grupos (Front-end, Back-end, Mobile, Ferramentas).
8. **Contato + rodapé**: chamada final com e-mail, copiar e-mail (com alternativa se a cópia falhar) e currículo.

A ordem segue o fluxo de leitura de um recrutador: quem é e como pensa a arquitetura → o que já construiu → onde trabalhou → quem é e onde estudou → detalhamento técnico → como falar com você.

**Detalhe de projeto**: voltar aos projetos, nome, resumo, tecnologias e links; imagens e vídeo com legenda (e "Descrição do vídeo"); blocos do estudo de caso só quando há conteúdo; botão final "Ver todos os projetos". Slug inexistente ou rascunho mostra "Página não encontrada." com retorno à listagem.

## Acessibilidade

O que foi verificado neste projeto (não é uma auditoria WCAG completa):

- **Contraste dos tokens de texto**, calculado pela fórmula de luminância relativa da WCAG: `ink`, `ink-soft` e `ink-muted` sobre `canvas`, `surface` e `surface-2` ficam entre **6,6:1** (`ink-muted` sobre `surface-2`) e **17,9:1**; `accent` sobre os fundos, de **8,3:1** a **9,6:1**; texto `canvas` sobre `accent` **9,6:1** e sobre `online` **11,3:1**. Todos acima de 4,5:1.
- **Bordas** `line` (1,3:1) e `line-strong` (1,9:1) sobre `canvas` ficam abaixo de 3:1. São decorativas: os controles são identificados pelo texto, e estados selecionados usam preenchimento âmbar.
- Link "Pular para o conteúdo", um `h1` por página e foco visível por teclado (contorno âmbar).
- Demonstração de arquitetura com conteúdo equivalente em HTML (etapa atual em região `aria-live`, roteiro completo e descrição de cada componente), utilizável sem WebGL.
- `prefers-reduced-motion: reduce` desativa a rolagem suave, o reveal e as animações (regra global em `styles.css`); na demonstração, a execução vira avanço por etapas.

Pendente: auditoria com leitor de tela, zoom de 200% em todas as seções e ferramenta automatizada de contraste sobre a página renderizada.

## Movimento

Animações de interface só com CSS (`transform`/`opacity`, propriedades explícitas — nunca `transition: all`). A exceção é a visualização 3D opcional da demonstração de arquitetura (Three.js).

| Token / utilitário | Valor | Uso |
| --- | --- | --- |
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Entradas, hover e press (classe Tailwind `ease-out`) |
| `--ease-in` | `cubic-bezier(0.55, 0, 1, 0.45)` | Saídas curtas (fechar menu) |
| `ui-transition` | cor, borda, fundo, `translate`, `scale` · 200ms | Todo elemento interativo |
| `ui-press` | `scale: 0.97` em `:active` | Botões e links (feedback de toque) |
| `hero-enter` | fade + 20px para cima · 650ms, `--enter-delay` | Entrada do hero, só em CSS: visível sem esperar o JavaScript |
| `appReveal` (`RevealDirective`) | fade + 20px para cima · 700ms | Elementos ao entrar na viewport; `[revealDelay]` escalona irmãos (~80ms). Só ocultos quando o navegador executa scripts (`scripting: enabled`) |

- **Rolagem**: `scroll-behavior: smooth`, barra de progresso de leitura na navegação (scroll-driven animation, só onde há suporte) e link ativo da seção atual (scroll-spy).
- **Demonstração de arquitetura**: diagrama HTML por padrão no celular; no desktop, a visualização 3D é ativada quando o navegador fica ocioso. Um pacote âmbar percorre as conexões da etapa atual e só os componentes envolvidos ficam em destaque. O loop de animação roda apenas durante a execução, pausa com a aba oculta ou fora da tela e termina parado (sem repetição automática).
- **Projetos**: ao trocar o filtro, os cartões reentram escalonados.
- **Menu móvel**: `animate.enter` / `animate.leave` do Angular com classes `menu-enter`, `menu-leave`, `menu-item-enter` e `icon-swap`.
- **Hover**: cartões sobem 4px e reforçam a borda; setas `↗`/`→` deslocam levemente. Em telas touch o hover não dispara (Tailwind v4 usa `@media (hover: hover)`).
