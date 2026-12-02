import { TestBed } from '@angular/core/testing';
import { PortfolioProject } from '../models/portfolio.model';
import {
  ALL_PROJECTS,
  PortfolioService,
  projectFilterOptions,
  publishedProjects,
} from './portfolio.service';

function project(slug: string, overrides: Partial<PortfolioProject> = {}): PortfolioProject {
  return {
    id: slug,
    slug,
    title: slug,
    category: 'web',
    publication: 'published',
    featured: false,
    order: 1,
    summary: 'Resumo.',
    technologies: ['angular'],
    primaryTechnologies: ['angular'],
    media: [],
    links: [],
    ...overrides,
  };
}

describe('project publication', () => {
  const catalog = [
    project('third', { order: 3, primaryTechnologies: ['react'], technologies: ['react'] }),
    project('draft', {
      order: 0,
      publication: 'draft',
      primaryTechnologies: ['java', 'spring-boot'],
      technologies: ['java', 'spring-boot'],
    }),
    project('first', { order: 1 }),
    project('second', { order: 2 }),
  ];

  it('keeps drafts out and sorts published projects by order', () => {
    expect(publishedProjects(catalog).map(({ slug }) => slug)).toEqual([
      'first',
      'second',
      'third',
    ]);
  });

  it('derives filters only from published projects, without duplicates', () => {
    expect(projectFilterOptions(publishedProjects(catalog))).toEqual(['angular', 'react']);
  });
});

describe('PortfolioService', () => {
  let service: PortfolioService;

  beforeEach(() => {
    service = TestBed.inject(PortfolioService);
  });

  it('gives every published project a unique slug (one detail page each)', () => {
    const slugs = service.projects().map(({ slug }) => slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('offers only filters that have at least one published project', () => {
    for (const filter of service.filterOptions()) {
      service.selectFilter(filter);
      expect(service.filteredProjects().length, filter).toBeGreaterThan(0);
    }
  });

  it('applies the filter to featured and other projects, and "Todos" restores the full list', () => {
    const [filter] = service.filterOptions();
    service.selectFilter(filter);

    const visible = [...service.featuredProjects(), ...service.otherProjects()];
    expect(visible.length).toBe(service.filteredProjects().length);
    expect(visible.every((item) => item.primaryTechnologies.includes(filter))).toBe(true);

    service.selectFilter(ALL_PROJECTS);
    expect(service.filteredProjects()).toEqual(service.projects());
  });

  it('finds published projects by slug and returns nothing for unknown slugs', () => {
    const [first] = service.projects();
    expect(service.projectBySlug(first.slug)).toBe(first);
    expect(service.projectBySlug('projeto-inexistente')).toBeUndefined();
  });
});
