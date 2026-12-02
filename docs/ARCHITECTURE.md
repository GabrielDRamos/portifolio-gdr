# Arquitetura — portifolio-gdr

## Visão Geral

Aplicação **Angular 22** com foco em **Mobile-First** e dados tipados localmente em TypeScript (o acesso passa por `PortfolioService`, o que facilita migrar para CMS ou API no futuro). No build, a página inicial e cada projeto publicado viram HTML estático pré-renderizado (SSG); no navegador, o Angular hidrata esse HTML e a navegação segue como SPA.

```mermaid
flowchart LR
    Data["core/data/*.data.ts (dados tipados)"] --> Svc["PortfolioService (Signals e computed)"]
    Svc --> UI["Features e componentes (Angular 22 + Tailwind v4)"]
    UI --> Build["ng build: HTML de / e /projetos/:slug"]
    Build --> SEO["scripts/generate-seo-files.mjs: sitemap.xml e robots.txt"]
    Build --> Host["Vercel: arquivos estáticos, demais rotas em index.csr.html"]
```

## Estrutura de Pastas

```text
portifolio-gdr/
├── .agents/skills/                    # Skills sob demanda (Angular + Design)
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DESIGN_SYSTEM.md
│   ├── PROJETOS.md                    # Cadastro de projetos, mídias, links e currículo
│   ├── TECH_STACK.md
│   └── examples/project.future.example.json   # Modelo de projeto futuro (não importado)
├── frontend/
│   ├── public/                        # Servido como está
│   │   ├── assets/cv/                 # Currículo em PDF
│   │   ├── assets/project-examples/   # Prévias ilustrativas (SVG) e vídeo de exemplo da demonstração
│   │   └── og-image.png               # Imagem de compartilhamento (1200 × 630)
│   ├── scripts/generate-seo-files.mjs # Pós-build: sitemap.xml e robots.txt a partir das páginas geradas
│   ├── vercel.json                    # Build, saída e reescrita para index.csr.html
│   └── src/
│       ├── main.ts / main.server.ts   # Entradas do navegador e do prerender
│       └── app/
│           ├── app.config.ts          # Roteador, hidratação (com replay de eventos)
│           ├── app.config.server.ts   # Configuração do prerender
│           ├── app.routes.ts          # Rotas: '', 'projetos/:slug', '**'
│           ├── app.routes.server.ts   # O que é pré-renderizado (início e projetos publicados)
│           ├── core/
│           │   ├── config/site.config.ts   # SITE_URL de produção e SEO padrão
│           │   ├── models/                 # Interfaces (Profile, PortfolioProject, Experience...)
│           │   ├── data/                   # portfolio.data.ts, projects.data.ts, technologies.data.ts
│           │   └── services/               # PortfolioService, SeoService
│           ├── shared/
│           │   ├── components/        # navbar, site-footer, project-card, project-media, social-icon
│           │   └── directives/        # reveal.ts (RevealDirective)
│           └── features/
│               ├── home/              # home.ts + sections/ (hero, projects, experience, about, education, technologies, contact)
│               ├── architecture-demo/ # Demonstração de arquitetura (ver abaixo)
│               ├── project-detail/    # /projetos/:slug
│               └── not-found/         # Rotas e slugs inexistentes
├── AGENTS.md
└── README.md
```

## Rotas

| Rota | Componente | Renderização |
| --- | --- | --- |
| `/` | `HomeComponent` | Pré-renderizada |
| `/projetos/:slug` | `ProjectDetailComponent` | Pré-renderizada para cada projeto publicado; slug desconhecido ou rascunho mostra o bloco de não encontrado (`noindex`) |
| `**` | `NotFoundComponent` | Só no navegador (`index.csr.html`), `noindex` |

O roteador usa `withComponentInputBinding` (o `:slug` chega como input), rolagem por âncora com deslocamento da altura do cabeçalho, restauração da posição ao voltar e View Transitions entre páginas (ignoradas em saltos para âncoras da mesma página).

## Modelo de Dados (`core/models/portfolio.model.ts`)

- **`Profile`**: `fullName`, `brand`, `brandSuffix`, `role`, `specialty`, `intro`, `introHighlights`, `aboutTitle`, `bio`, `facts`, `contactMessage`, `email`, `socials`, `resume` (`url` ou `null`, `downloadName`).
- **`PortfolioProject`**: `id`, `slug`, `title`, `year?`, `category`, `publication` (`draft` | `published`), `stage?`, `featured`, `order`, `summary`, `technologies`, `primaryTechnologies`, `media` (`ProjectImage` | `ProjectVideo`, com `origin` `real` ou `illustrative`), `links` (`repository` | `live` | `example`), `caseStudy?`. Campos e regras em [PROJETOS.md](PROJETOS.md).
- **`SkillGroup`**: `category` (`frontend` | `backend` | `mobile` | `tools`), `label`, `title`, `items`.
- **`Experience`**: `id`, `role`, `company`, `period`, `location`, `current`, `highlights`, `stack`.
- **`Education`**: `id`, `level`, `title`, `institution`, `status`, `highlights`, `tags`.

`PortfolioService.projects` contém só os projetos publicados, em ordem. Dele derivam os cards, as opções de filtro (tecnologias principais dos publicados), o detalhe por slug e os parâmetros do prerender. Rascunhos nunca chegam a essas listas, mas fazem parte do JavaScript enviado ao navegador.

## Seções e Âncoras

Ordem da página inicial: `#inicio` (com a demonstração em `#arquitetura`) → `#projetos` → `#experiencia` → `#sobre` → `#formacao` → `#tecnologias` → `#contato`.

## Demonstração de arquitetura (`features/architecture-demo/`)

Fluxo conceitual "solicitação → relatório" (Angular → API Spring Boot → PostgreSQL/RabbitMQ → Worker), todo local: nenhuma requisição é feita.

- `architecture-simulation.ts`: controlador em TypeScript puro, sem Angular nem Three.js. Define nós, conexões e as 9 etapas; `start` é ignorado durante uma execução, `pause`/`resume`/`reset`/`next` (avanço manual), fim estático sem repetição. Coberto por `architecture-simulation.spec.ts`.
- `architecture-scene.ts`: adaptador Three.js carregado por `import()` dinâmico, fora do bundle inicial. Renderiza sob demanda, limita a densidade de pixels a 2 e libera geometrias, materiais e o contexto WebGL ao sair.
- `architecture-demo.ts`: controles HTML, região `aria-live` com a etapa atual, roteiro completo em `<details>` e um diagrama HTML equivalente (padrão no celular e alternativa sem WebGL). A visualização 3D é ativada automaticamente só em telas a partir de `64rem`; pausa com a aba oculta ou fora da tela, e com movimento reduzido a demonstração avança por etapas.

## Renderização, SEO e hospedagem

- `angular.json`: `outputMode: "static"` com `server: src/main.server.ts`. Não há servidor em produção: o prerender só roda no build.
- `SeoService` define título, descrição, canonical, Open Graph e Twitter a partir de `SITE_URL` (`core/config/site.config.ts`); como roda no prerender, as tags já saem no HTML.
- APIs do navegador (observadores, `matchMedia`, WebGL, `requestAnimationFrame`) só rodam em `afterNextRender` ou em resposta a eventos, nunca durante o prerender.
- `npm run build` executa `ng build` e depois `scripts/generate-seo-files.mjs`, que gera `sitemap.xml` com o canonical de cada página indexável gerada e `robots.txt`.
- `vercel.json`: arquivos existentes (inclusive `projetos/<slug>/index.html`) são servidos primeiro; qualquer outro caminho é reescrito para `index.csr.html`, que renderiza a página de não encontrado no navegador.

## Abordagem Mobile-First

- Layout base pensado para viewports de **360px a 430px** (1 coluna, menu móvel, alvos de toque de no mínimo `44px`).
- Adaptação progressiva via breakpoints Tailwind (`sm:`, `md:`, `lg:`) para tablets e desktops (`max-w-6xl` centralizado; detalhe de projeto em `max-w-4xl`).
