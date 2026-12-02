import { DOCUMENT, inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { DEFAULT_SEO, SITE_NAME, SITE_URL } from '../config/site.config';

export interface PageSeo {
  title: string;
  description: string;
  /** Site-relative path, e.g. `/projetos/gdgallery`. */
  path: string;
  type?: 'website' | 'article';
  /** Indexable pages only; the not-found page sets `false`. */
  index?: boolean;
}

/**
 * Title, description, canonical, Open Graph and Twitter tags for the current page. Runs during
 * prerender too, so the tags are already in the initial HTML.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  update(page: PageSeo): void {
    const url = `${SITE_URL}${page.path}`;
    const image = `${SITE_URL}${DEFAULT_SEO.image}`;

    this.title.setTitle(page.title);
    this.setName('description', page.description);
    this.setName('robots', page.index === false ? 'noindex' : 'index, follow');

    this.setProperty('og:site_name', SITE_NAME);
    this.setProperty('og:locale', 'pt_BR');
    this.setProperty('og:type', page.type ?? 'website');
    this.setProperty('og:title', page.title);
    this.setProperty('og:description', page.description);
    this.setProperty('og:url', url);
    this.setProperty('og:image', image);
    this.setProperty('og:image:width', '1200');
    this.setProperty('og:image:height', '630');
    this.setProperty('og:image:alt', DEFAULT_SEO.imageAlt);

    this.setName('twitter:card', 'summary_large_image');
    this.setName('twitter:title', page.title);
    this.setName('twitter:description', page.description);
    this.setName('twitter:image', image);

    this.setCanonical(page.index === false ? null : url);
  }

  private setName(name: string, content: string): void {
    this.meta.updateTag({ name, content }, `name="${name}"`);
  }

  private setProperty(property: string, content: string): void {
    this.meta.updateTag({ property, content }, `property="${property}"`);
  }

  private setCanonical(url: string | null): void {
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (url === null) {
      link?.remove();
      return;
    }
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }
}
