import { inject } from '@angular/core';
import { PrerenderFallback, RenderMode, ServerRoute } from '@angular/ssr';
import { PortfolioService } from './core/services/portfolio.service';

/**
 * Static output (`outputMode: "static"`): the home and every published project are rendered to
 * HTML at build time, with their content and meta tags. Drafts are not in
 * `PortfolioService.projects()`, so they never get a page (nor a sitemap entry, which is derived
 * from these pages). Any other URL is rendered in the browser from `index.csr.html`.
 */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  {
    path: 'projetos/:slug',
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.Client,
    getPrerenderParams: async () =>
      inject(PortfolioService)
        .projects()
        .map(({ slug }) => ({ slug })),
  },
  { path: '**', renderMode: RenderMode.Client },
];
