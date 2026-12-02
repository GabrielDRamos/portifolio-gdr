export type SocialIcon = 'github' | 'linkedin';

export interface SocialLink {
  label: string;
  url: string;
  icon: SocialIcon;
}

/** One layer of the main stack (e.g. Angular / Spring Boot / PostgreSQL); shown as a large hub in the hero network. */
export interface CoreTech {
  layer: string;
  name: string;
  language: string;
}

export interface ProfileFact {
  label: string;
  value: string;
}

export interface Profile {
  fullName: string;
  brand: string;
  brandSuffix: string;
  role: string;
  /** Hero intro; technology names listed in `coreStack` are highlighted when rendered. */
  intro: string;
  coreStack: CoreTech[];
  /** Less-used technologies, shown as smaller hubs in the hero network. */
  supportingStack: string[];
  aboutTitle: string;
  bio: string[];
  facts: ProfileFact[];
  availability: string;
  contactMessage: string;
  email: string;
  socials: SocialLink[];
}

export type ProjectKind = 'Fullstack' | 'Web' | 'API' | 'Mobile';

export interface Project {
  slug: string;
  title: string;
  kind: ProjectKind;
  /** Optional: hidden on the card when unknown. */
  year?: string;
  description: string;
  highlights: string[];
  stack: string[];
  repoUrl?: string;
  liveUrl?: string;
}

export type SkillCategory ='frontend' | 'backend' | 'mobile' | 'tools';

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
