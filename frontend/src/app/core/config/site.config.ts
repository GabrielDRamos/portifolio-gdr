/**
 * Public site settings. Canonical and Open Graph URLs are always built from SITE_URL (production),
 * never from a temporary preview host.
 */
export const SITE_URL = 'https://portifolio-gdr.vercel.app';

export const SITE_NAME = 'Gabriel Duarte';

export const DEFAULT_SEO = {
  title: 'Gabriel Duarte — Desenvolvedor Fullstack | Java e Angular',
  description:
    'Desenvolvedor fullstack com experiência em Angular, Java, Spring Boot e PostgreSQL. Conheça meus projetos, minha trajetória e minhas decisões técnicas.',
  image: '/og-image.png',
  imageAlt: 'Gabriel Duarte — Desenvolvedor Fullstack. Java, Spring Boot e Angular.',
} as const;
