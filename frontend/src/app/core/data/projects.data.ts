import { PortfolioProject, ProjectImage } from '../models/portfolio.model';

/**
 * Project catalog. Cards, filters, detail pages (`/projetos/:slug`) and prerendered routes are all
 * derived from this list — adding a project never requires touching a component.
 * See docs/PROJETOS.md for the registration guide and docs/examples/project.future.example.json.
 *
 * Content comes from the résumé and the repositories; blocks without reliable information are omitted.
 */

const ILLUSTRATIVE_CAPTION = 'Prévia ilustrativa — imagem de exemplo para apresentação do projeto.';

/** Illustrative 16:10 preview stored in public/assets/project-examples/. */
function illustrativePreview(file: string, alt: string): ProjectImage {
  return {
    id: `${file}-preview`,
    kind: 'image',
    origin: 'illustrative',
    src: `/assets/project-examples/${file}-preview.svg`,
    alt,
    width: 800,
    height: 500,
    caption: ILLUSTRATIVE_CAPTION,
  };
}

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'moises-lyric-writer',
    slug: 'moises-lyric-writer',
    title: 'Moises Lyric-Writer',
    year: 2024,
    category: 'mobile',
    publication: 'published',
    featured: true,
    order: 1,
    summary:
      'Aplicativo Android nativo para compor letras de música: o usuário digita uma palavra e recebe sugestões de palavras e frases complementares.',
    technologies: ['kotlin', 'android-sdk', 'retrofit', 'coroutines'],
    primaryTechnologies: ['kotlin'],
    media: [
      illustrativePreview(
        'moises',
        'Ilustração de um editor de letras em um celular, com sugestões de palavras destacadas em amarelo.',
      ),
    ],
    links: [{ kind: 'repository', label: 'Código', href: 'https://github.com/GabrielDRamos/Projeto-Moises' }],
    caseStudy: {
      problem:
        'Ajudar na composição de letras: a partir de uma palavra, sugerir palavras ou frases complementares, com tom ou humor personalizável.',
      contribution:
        'Projeto em grupo, conduzido em colaboração com a empresa Moises. Participei ativamente do desenvolvimento do aplicativo em Kotlin, no Android Studio.',
      solution:
        'Aplicativo Android nativo em que o usuário insere uma palavra e recebe sugestões automáticas, podendo ajustar o tom ou humor das sugestões.',
      decisions: [
        'RecyclerView com o padrão Adapter e ViewHolder para listar as sugestões.',
        'Activities e Fragments para organizar as telas.',
        'Consumo de API com Retrofit e coroutines.',
      ],
      outcome:
        'Meu grupo foi um dos dois que entregaram o produto final, com feedback positivo da Moises.',
    },
  },
  {
    id: 'portifolio-gdr',
    slug: 'portifolio-gdr',
    title: 'Portfólio Pessoal',
    year: 2026,
    category: 'web',
    publication: 'published',
    featured: true,
    order: 2,
    summary:
      'Este site: SPA em Angular com Standalone Components, Signals e Tailwind CSS, com uma demonstração interativa de arquitetura em Three.js.',
    technologies: ['angular', 'typescript', 'tailwind', 'threejs'],
    primaryTechnologies: ['angular'],
    media: [
      illustrativePreview(
        'portfolio',
        'Ilustração de uma janela de navegador com o portfólio: título à esquerda e diagrama de arquitetura à direita.',
      ),
      // Gravação da demonstração de arquitetura deste site (fluxo conceitual, sem backend real).
      {
        id: 'architecture-example-video',
        kind: 'video',
        origin: 'illustrative',
        src: '/assets/project-examples/architecture-demo.webm',
        poster: '/assets/project-examples/architecture-demo-poster.webp',
        title: 'Vídeo de exemplo da arquitetura interativa',
        caption: 'Vídeo de exemplo — demonstração conceitual de arquitetura.',
        transcript:
          'A interface solicita um relatório. A API registra a solicitação, publica a tarefa e responde que ela foi aceita. O worker processa a tarefa e atualiza o estado. Uma nova consulta informa que o relatório está pronto.',
        mimeType: 'video/webm',
      },
    ],
    links: [
      { kind: 'repository', label: 'Código', href: 'https://github.com/GabrielDRamos/portifolio-gdr' },
      { kind: 'live', label: 'Ver online', href: 'https://portifolio-gdr.vercel.app' },
      { kind: 'example', label: 'Ver demonstração de exemplo', href: '/#arquitetura' },
    ],
    caseStudy: {
      problem:
        'Apresentar trajetória, projetos e competências de forma clara no celular e no desktop, com conteúdo fácil de manter.',
      solution:
        'Conteúdo em dados TypeScript tipados, separado dos componentes. Cada projeto publicado ganha card, filtro e página de detalhes a partir desses dados.',
      decisions: [
        'Three.js carregado sob demanda (import dinâmico), fora do bundle inicial.',
        'Demonstração de arquitetura com conteúdo equivalente em HTML, controles por teclado e avanço por etapas quando o movimento reduzido está ativo.',
        'Animações de interface em CSS, respeitando prefers-reduced-motion.',
        'Início e páginas de projeto pré-renderizados no build, com metadados de compartilhamento e sitemap gerados a partir dos projetos publicados.',
      ],
    },
  },
  {
    id: 'api-restful-alunos',
    slug: 'api-restful-alunos',
    title: 'API Restful com Deploy',
    year: 2023,
    category: 'fullstack',
    publication: 'published',
    featured: true,
    order: 3,
    summary:
      'CRUD completo para gerenciar informações de alunos: API em Node.js com Express e MySQL, com front-end em HTML, CSS e JavaScript puro.',
    technologies: ['nodejs', 'express', 'mysql', 'javascript', 'html-css', 'digital-ocean'],
    primaryTechnologies: ['nodejs'],
    media: [
      illustrativePreview(
        'api',
        'Ilustração de um fluxo de dados: front-end, API REST com rotas de CRUD e banco de dados MySQL.',
      ),
    ],
    links: [{ kind: 'repository', label: 'Código', href: 'https://github.com/GabrielDRamos/api-alunosunipe' }],
    caseStudy: {
      problem: 'Gerenciar informações de alunos com operações de criação, consulta, atualização e exclusão.',
      solution:
        'API RESTful em Node.js com Express e MySQL, consumida por um front-end em HTML, CSS e JavaScript puro.',
      decisions: [
        'Endpoints REST para criar, listar, atualizar e excluir registros.',
        'Deploy em servidor Linux na Digital Ocean, com acesso via SSH e envio de arquivos por SFTP (FileZilla).',
      ],
    },
  },
  {
    id: 'gdgallery',
    slug: 'gdgallery',
    title: 'GDGallery',
    year: 2024,
    category: 'fullstack',
    publication: 'published',
    featured: false,
    order: 4,
    summary:
      'Aplicação de upload de imagens: o usuário envia arquivos ao servidor e eles são listados em uma galeria renderizada com Blade.',
    technologies: ['php', 'laravel', 'mysql', 'html-css'],
    primaryTechnologies: ['laravel'],
    media: [
      illustrativePreview('gallery', 'Ilustração de uma galeria em grade com um botão de envio de imagem.'),
    ],
    links: [{ kind: 'repository', label: 'Código', href: 'https://github.com/GabrielDRamos/GDGallery' }],
    caseStudy: {
      solution:
        'Os usuários selecionam e enviam imagens ao servidor, que as armazena e lista em uma interface feita com Blade (PHP).',
      decisions: [
        'Imagens em armazenamento local para recuperação rápida, com a URL registrada no banco de dados.',
        'Exclusão direto do servidor, com atualização imediata da lista exibida na página.',
      ],
    },
  },
  {
    id: 'gerenciador-de-tarefas',
    slug: 'gerenciador-de-tarefas',
    title: 'Gerenciador de Tarefas',
    year: 2022,
    category: 'web',
    publication: 'published',
    featured: false,
    order: 5,
    summary:
      'App para organizar tarefas do dia a dia, consumindo a API JSONPlaceholder para exibir tarefas fictícias.',
    technologies: ['react', 'javascript', 'axios', 'react-router'],
    primaryTechnologies: ['react'],
    media: [
      illustrativePreview('tasks', 'Ilustração de uma lista de tarefas com caixas de seleção, algumas concluídas.'),
    ],
    links: [{ kind: 'repository', label: 'Código', href: 'https://github.com/GabrielDRamos/TaskList-Exemplo' }],
    caseStudy: {
      solution: 'Criar, excluir e marcar tarefas como concluídas, com uma tela para ver cada tarefa em detalhes.',
      decisions: ['Navegação entre lista e detalhes com React Router.', 'Requisições à JSONPlaceholder com Axios.'],
    },
  },
  {
    id: 'consulta-clima',
    slug: 'consulta-clima',
    title: 'Consulta de Clima',
    year: 2023,
    category: 'web',
    publication: 'published',
    featured: false,
    order: 6,
    summary: 'Tela que exibe as condições do clima da cidade buscada pelo usuário, consumindo uma API climática.',
    technologies: ['javascript', 'html-css', 'rest-api'],
    primaryTechnologies: ['javascript'],
    media: [
      illustrativePreview('weather', 'Ilustração de um campo de busca de cidade e um cartão com ícone de clima.'),
    ],
    links: [{ kind: 'repository', label: 'Código', href: 'https://github.com/GabrielDRamos/api-clima-js' }],
    caseStudy: {
      solution: 'O usuário informa a cidade e o resultado é exibido na mesma tela.',
      decisions: ['Consumo de API externa com JavaScript puro, sem frameworks.'],
    },
  },
];
