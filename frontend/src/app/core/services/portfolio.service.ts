import { Injectable, computed, signal } from '@angular/core';
import {
  PORTFOLIO_EDUCATION,
  PORTFOLIO_EXPERIENCES,
  PORTFOLIO_PROFILE,
  PORTFOLIO_SKILLS,
} from '../data/portfolio.data';
import { PORTFOLIO_PROJECTS } from '../data/projects.data';
import { TechnologyId } from '../data/technologies.data';
import { Education, Experience, PortfolioProject, Profile, SkillGroup } from '../models/portfolio.model';

export const ALL_PROJECTS = 'all';
export type ProjectFilter = TechnologyId | typeof ALL_PROJECTS;

/** Published projects only, in display order. Drafts never leave this function. */
export function publishedProjects(projects: readonly PortfolioProject[]): PortfolioProject[] {
  return projects.filter((project) => project.publication === 'published').sort((a, b) => a.order - b.order);
}

/** Filter options: primary technologies of published projects, in order of first appearance. */
export function projectFilterOptions(projects: readonly PortfolioProject[]): TechnologyId[] {
  return [...new Set(projects.flatMap((project) => project.primaryTechnologies))];
}

@Injectable({ providedIn: 'root' })
export class PortfolioService {
  readonly profile = signal<Profile>(PORTFOLIO_PROFILE).asReadonly();
  readonly experiences = signal<Experience[]>(PORTFOLIO_EXPERIENCES).asReadonly();
  readonly education = signal<Education[]>(PORTFOLIO_EDUCATION).asReadonly();
  readonly skillGroups = signal<SkillGroup[]>(PORTFOLIO_SKILLS).asReadonly();
  readonly projects = signal<PortfolioProject[]>(publishedProjects(PORTFOLIO_PROJECTS)).asReadonly();

  // Kept in this root service so the filter survives a trip to a project detail page and back.
  private readonly selectedFilterState = signal<ProjectFilter>(ALL_PROJECTS);
  readonly selectedFilter = this.selectedFilterState.asReadonly();

  readonly filterOptions = computed(() => projectFilterOptions(this.projects()));

  readonly filteredProjects = computed(() => {
    const filter = this.selectedFilter();
    const projects = this.projects();
    return filter === ALL_PROJECTS
      ? projects
      : projects.filter((project) => project.primaryTechnologies.includes(filter));
  });

  readonly featuredProjects = computed(() => this.filteredProjects().filter((project) => project.featured));
  readonly otherProjects = computed(() => this.filteredProjects().filter((project) => !project.featured));

  selectFilter(filter: ProjectFilter): void {
    this.selectedFilterState.set(filter);
  }

  /** Published project by slug, or `undefined` (unknown or draft). */
  projectBySlug(slug: string): PortfolioProject | undefined {
    return this.projects().find((project) => project.slug === slug);
  }
}
