import type { TechnologyId } from '../data/technologies.data';

export type SocialIcon = 'github' | 'linkedin';

export interface SocialLink {
  label: string;
  url: string;
  icon: SocialIcon;
}

export interface ProfileFact {
  label: string;
  value: string;
}

/** Résumé PDF served from `public/`. With `url: null` every download action is hidden. */
export interface ResumeConfig {
  url: string | null;
  downloadName: string;
}

/** One layer of the main stack (e.g. Angular / Spring Boot / PostgreSQL). */
export interface CoreTech {
  layer: string;
  name: string;
  language: string;
}

export interface Profile {
  fullName: string;
  brand: string;
  brandSuffix: string;
  role: string;
  /** Short specialty line under the role (hero). */
  specialty: string;
  /** Hero description; terms listed in `introHighlights` are emphasized when rendered. */
  intro: string;
  introHighlights: string[];
  /** Main stack, one entry per layer; drawn as the hubs of the hero 3D network. */
  coreStack: CoreTech[];
  aboutTitle: string;
  bio: string[];
  facts: ProfileFact[];
  contactMessage: string;
  email: string;
  socials: SocialLink[];
  resume: ResumeConfig;
}

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

/** `draft` never reaches cards, filters, detail pages or prerendered routes. It is NOT a privacy guard. */
export type Publication = 'draft' | 'published';
/** Only set when the project's maturity is actually known. */
export type ProjectStage = 'in-progress' | 'completed' | 'maintained';
/** `illustrative` media must be labeled as such next to the media itself. */
export type MediaOrigin = 'real' | 'illustrative';
export type ProjectCategory = 'web' | 'mobile' | 'fullstack';

interface MediaBase {
  id: string;
  origin: MediaOrigin;
  caption: string;
}

export interface ProjectImage extends MediaBase {
  kind: 'image';
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface ProjectVideo extends MediaBase {
  kind: 'video';
  src: string;
  poster: string;
  title: string;
  /** Text description of what the video shows (also serves users who cannot play it). */
  transcript: string;
  mimeType: 'video/webm' | 'video/mp4';
}

export type ProjectMedia = ProjectImage | ProjectVideo;

export interface ProjectLink {
  /** `example` points to a demo implemented in this site (internal route), never to a fake URL. */
  kind: 'repository' | 'live' | 'example';
  label: string;
  /** External URL, or an internal path starting with `/` (may include `#fragment`). */
  href: string;
}

/** Every field is optional: missing blocks are simply not rendered. */
export interface CaseStudy {
  problem?: string;
  contribution?: string;
  solution?: string;
  decisions?: string[];
  challenges?: string[];
  outcome?: string;
}

export interface PortfolioProject {
  id: string;
  /** Unique and stable: it is the detail page URL (`/projetos/:slug`). */
  slug: string;
  title: string;
  year?: number;
  category: ProjectCategory;
  publication: Publication;
  stage?: ProjectStage;
  featured: boolean;
  order: number;
  summary: string;
  technologies: TechnologyId[];
  /** Subset of `technologies` used by the project filter. */
  primaryTechnologies: TechnologyId[];
  media: ProjectMedia[];
  links: ProjectLink[];
  caseStudy?: CaseStudy;
}

// ---------------------------------------------------------------------------
// Other sections
// ---------------------------------------------------------------------------

export type SkillCategory = 'frontend' | 'backend' | 'mobile' | 'tools';

export interface SkillGroup {
  category: SkillCategory;
  label: string;
  title: string;
  items: string[];
}

/** Degrees and complementary courses, shown in the "Formação" section. */
export interface Education {
  id: string;
  /** e.g. "Pós-graduação", "Graduação", "Cursos livres". */
  level: string;
  title: string;
  institution: string;
  /** e.g. "Concluída", "Em andamento". */
  status: string;
  highlights: string[];
  tags: string[];
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  current: boolean;
  highlights: string[];
  stack: string[];
}
