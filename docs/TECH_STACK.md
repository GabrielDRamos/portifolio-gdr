# Stack Técnica — portifolio-gdr

Tecnologias, versões e ferramentas do projeto (100% frontend em Angular, sem servidor em produção).

## Resumo da Stack

| Camada | Tecnologia | Versão | Papel no Projeto |
| :--- | :--- | :--- | :--- |
| **Framework** | Angular | 22.3 | Standalone Components, Signals, roteamento lazy e hidratação |
| **Prerender (build)** | `@angular/ssr` + `@angular/platform-server` | 22.3 | Gera o HTML de `/` e de cada `/projetos/:slug` publicado no `ng build` (`outputMode: "static"`); não roda em produção |
| **Linguagem** | TypeScript | 6.0 | Tipagem estrita (`strict: true`) |
| **Estilização** | Tailwind CSS | 4.x (`@tailwindcss/postcss`) | Design system utilitário com abordagem Mobile-First |
| **3D** | Three.js (`three`) | 0.187 | Visualização 3D opcional da demonstração de arquitetura, carregada sob demanda via `import()` (chunk lazy, fora do bundle inicial) |
| **Testes** | Vitest (via `@angular/build:unit-test`) + jsdom | 5.x | Testes unitários da simulação de arquitetura e da publicação de projetos |
| **Runtime local** | Node.js / npm | Node 24.15+ ou 26 / npm 11+ | Angular CLI, build e script de pós-build |
| **Dados** | Módulos TypeScript | Local (`core/data/`) | Conteúdo tipado, sem dependência de servidor externo |

## Por que 100% Angular?

- **Simplicidade**: sem backend ou banco de dados para manter o conteúdo de um portfólio.
- **Deploy estático**: o build (`frontend/dist/frontend/browser`) é um conjunto de arquivos estáticos; HTML pré-renderizado melhora compartilhamento e indexação sem exigir servidor.
- **Angular 22 + Node 26**: `engines.node: "^24.15.0 || ^26.0.0"` (o intervalo fechado também fixa a versão usada no build da Vercel).

## Pré-requisitos de Ambiente Local

1. **Node.js** `^24.15.0` ou `^26.0.0` e **npm 11+**.

## Comandos Principais (dentro de `frontend/`)

- Instalar dependências: `npm install`
- Servidor de desenvolvimento: `npm start` (`http://localhost:4200`)
- Build de produção: `npm run build` — `ng build` (prerender) seguido de `scripts/generate-seo-files.mjs` (`sitemap.xml` e `robots.txt`)
- Testes unitários: `npm test`

## Deploy (Vercel)

Configuração versionada em [`frontend/vercel.json`](../frontend/vercel.json): preset Angular, `npm run build`, saída em `dist/frontend/browser` e cache longo (`immutable`) para os `.js`/`.css` com hash. Arquivos existentes têm precedência, então `/` e `/projetos/<slug>` são servidos pelo HTML pré-renderizado; qualquer outro caminho é reescrito para `index.csr.html`, que mostra a página de não encontrado no navegador. Passo a passo no [README](../README.md#deploy-na-vercel).
