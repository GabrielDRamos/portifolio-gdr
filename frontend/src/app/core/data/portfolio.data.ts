import { Education, Experience, Profile, SkillGroup } from '../models/portfolio.model';

export const PORTFOLIO_PROFILE: Profile = {
  fullName: 'Gabriel Duarte Ramos',
  brand: 'gabriel',
  brandSuffix: '.dev',
  role: 'Desenvolvedor Fullstack',
  specialty: 'Java, Spring Boot e Angular',
  intro:
    'Desenvolvo aplicações web com Angular e APIs com Java e Spring Boot. Tenho experiência em sistemas corporativos para saúde e setor público, da regra de negócio à interface.',
  introHighlights: ['Angular', 'Java', 'Spring Boot'],
  coreStack: [
    { layer: 'front-end web', name: 'Angular', language: 'TypeScript' },
    { layer: 'back-end & APIs', name: 'Spring Boot', language: 'Java' },
    { layer: 'mobile', name: 'React Native', language: 'TypeScript' },
    { layer: 'banco de dados', name: 'PostgreSQL', language: 'SQL' },
  ],
  aboutTitle: 'Do banco de dados à tela do celular.',
  bio: [
    'Sou desenvolvedor fullstack e trabalho remotamente na Basis Tecnologia da Informação, em sistemas do setor público. Antes, na Unimed JP, atuei em soluções de saúde para beneficiários e colaboradores — do aplicativo mobile em React Native e Flutter ao back-end em Spring Boot e PL/SQL —, da análise de requisitos à implementação.',
    'Comecei em 2017 como estagiário na SS Digital, onde passei por suporte e infraestrutura até chegar ao desenvolvimento. Essa trajetória me ensinou a entender a regra de negócio e quem usa o sistema antes de escrever código. Sou formado em Análise e Desenvolvimento de Sistemas (UNIPÊ) e pós-graduado em Fullstack Web Development (UNIESP).',
  ],
  facts: [
    { label: 'Atuação', value: 'Fullstack · Web + Mobile' },
    { label: 'Localização', value: 'João Pessoa · PB · Remoto' },
    { label: 'Em TI desde', value: '2017' },
  ],
  contactMessage: 'Estou aberto a oportunidades backend e fullstack, com Java, Spring Boot e Angular.',
  email: 'gduarter21@gmail.com',
  socials: [
    { label: 'GitHub', url: 'https://github.com/GabrielDRamos', icon: 'github' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/gabrieldramos', icon: 'linkedin' },
  ],
  // Swap the PDF at public/assets/cv/gabriel-duarte-curriculo.pdf; set `url: null` to hide every download action.
  resume: {
    url: '/assets/cv/gabriel-duarte-curriculo.pdf',
    downloadName: 'Gabriel-Duarte-Curriculo.pdf',
  },
};

export const PORTFOLIO_EXPERIENCES: Experience[] = [
  {
    id: 'exp-basis',
    role: 'Desenvolvedor Fullstack',
    company: 'Basis Tecnologia da Informação S.A.',
    period: 'jun/2026 — Atual',
    location: 'Remoto',
    current: true,
    highlights: [
      'Manutenção e desenvolvimento de sistemas para o Ministério do Meio Ambiente.',
      'Atuação fullstack: front-end em Angular com TypeScript e back-end em Java com Spring Boot, com dados em PostgreSQL.',
    ],
    stack: [
      'Angular',
      'TypeScript',
      'Spring Boot',
      'Java',
      'PostgreSQL',
      'RabbitMQ',
      'JasperReports',
      'Docker',
      'GitLab',
    ],
  },
  {
    id: 'exp-unimed-jp',
    role: 'Analista de Sistemas Júnior',
    company: 'Unimed JP',
    period: 'fev/2025 — mai/2026',
    location: 'João Pessoa · PB',
    current: false,
    highlights: [
      'Aplicativo Unimed JP (React Native + PL/SQL): desenvolvimento de novas telas e funcionalidades e manutenção do back-end, integrando experiência do usuário e regras de negócio.',
      'Sistema de Agendamento Online (Angular, Thymeleaf e Spring Boot): manutenção e evolução de funcionalidades críticas, com foco em desempenho e usabilidade.',
      'Relatórios corporativos no Jasper Studio com Java e SQL, fornecendo informações para a tomada de decisão.',
      'Novo aplicativo interno para colaboradores em Flutter, com arquitetura MVC e práticas de desenvolvimento multiplataforma.',
    ],
    stack: [
      'React Native',
      'TypeScript',
      'Angular',
      'Spring Boot',
      'Thymeleaf',
      'Flutter',
      'PL/SQL',
      'OracleDB',
      'APEX',
      'Jasper Studio',
      'GitLab',
      'Scrum',
    ],
  },
  {
    id: 'exp-ss-digital-dev',
    role: 'Desenvolvedor de Sistemas',
    company: 'SS Digital',
    period: 'dez/2024 — jan/2025',
    location: 'Paraíba',
    current: false,
    highlights: [
      'Telas front-end e back-end para sistemas de pedidos, veículos e corretores de imóveis.',
      'Participação no planejamento das regras de negócio e na criação de layouts alinhados às necessidades do cliente.',
      'Capacitação de novos funcionários nos processos e funcionalidades do sistema.',
    ],
    stack: ['PHP', 'jQuery', 'Bootstrap', 'AdminLTE', 'PostgreSQL', 'Docker', 'Linux', 'Scrum & Kanban'],
  },
  {
    id: 'exp-ss-digital-tech',
    role: 'Técnico de Informática',
    company: 'SS Digital',
    period: 'dez/2019 — nov/2024',
    location: 'Paraíba',
    current: false,
    highlights: [
      'Entrei como estagiário em 2017 e fui efetivado como técnico no fim de 2019, após processo seletivo.',
      'Suporte remoto e presencial a usuários e sistemas, cadastro de usuários e chamados.',
      'Treinamento de novas ferramentas, manuais do usuário e fluxogramas de processos.',
      'Manutenção de hardware, software, redes e impressoras; soluções low-code com Adianti Framework (PHP).',
    ],
    stack: ['Windows', 'Linux', 'Redes', 'WordPress', 'Adianti Framework'],
  },
];

export const PORTFOLIO_EDUCATION: Education[] = [
  {
    id: 'edu-uniesp',
    level: 'Pós-graduação',
    title: 'Fullstack Web Development',
    institution: 'UNIESP',
    status: 'Concluída',
    highlights: ['Especialização em desenvolvimento web de ponta a ponta, do front-end ao back-end.'],
    tags: [],
  },
  {
    id: 'edu-unipe',
    level: 'Graduação',
    title: 'Análise e Desenvolvimento de Sistemas',
    institution: 'UNIPÊ',
    status: 'Concluída',
    highlights: ['Graduação tecnológica com base em engenharia de software, programação e bancos de dados.'],
    tags: [],
  },
  {
    id: 'edu-certificates',
    level: 'Cursos livres',
    title: 'Certificações',
    institution: 'Alura · DevMedia · Curso em Vídeo · TakeBlip',
    status: 'Complementar',
    highlights: [
      'Formação Flutter (Alura) e Bootcamp Web Developer (TakeBlip).',
      'DevMedia: MVC, Node.js, JavaScript, Java e Kotlin.',
      'Curso em Vídeo: JavaScript, Git e Linux.',
    ],
    tags: ['Flutter', 'Node.js', 'JavaScript', 'Java', 'Kotlin', 'Git', 'Linux'],
  },
];

/** Java/Spring and Angular first: the professional focus of the portfolio. */
export const PORTFOLIO_SKILLS: SkillGroup[] = [
  {
    category: 'backend',
    label: 'Back-end & Dados',
    title: 'Spring Boot',
    items: [
      'Java',
      'PostgreSQL',
      'PL/SQL & OracleDB',
      'MySQL',
      'RabbitMQ',
      'Oracle APEX',
      'Node.js & Express',
      'PHP & Laravel',
      'APIs REST',
    ],
  },
  {
    category: 'frontend',
    label: 'Front-end',
    title: 'Angular',
    items: ['TypeScript', 'JavaScript', 'HTML & CSS', 'React', 'jQuery', 'Bootstrap', 'Thymeleaf'],
  },
  {
    category: 'mobile',
    label: 'Mobile',
    title: 'React Native',
    items: ['Flutter', 'Kotlin · Android SDK', 'Consumo de APIs'],
  },
  {
    category: 'tools',
    label: 'Ferramentas',
    title: 'Dia a dia',
    items: ['Git, GitHub & GitLab', 'Docker', 'Linux', 'Jasper Studio', 'Padrão MVC', 'Scrum & Kanban'],
  },
];
