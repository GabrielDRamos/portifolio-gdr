import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PortfolioService } from '../../core/services/portfolio.service';
import { SeoService } from '../../core/services/seo.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar';
import { SiteFooterComponent } from '../../shared/components/site-footer/site-footer';

/** Shared "not found" block: unknown routes and unknown/draft project slugs. */
@Component({
  selector: 'app-not-found-content',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block py-16 md:py-24' },
  template: `
    <p class="font-mono text-[13px] text-accent">404</p>
    <h1 class="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">Página não encontrada.</h1>
    <p class="mt-4 max-w-xl text-lg text-ink-muted">{{ message() }}</p>
    <div class="mt-8 flex flex-col gap-3 sm:flex-row">
      <a
        routerLink="/"
        fragment="projetos"
        class="inline-flex min-h-12 items-center justify-center rounded-lg bg-accent px-6 text-[15px] font-semibold text-canvas ui-transition ui-press hover:bg-accent-strong"
      >
        Ver projetos
      </a>
      <a
        routerLink="/"
        class="inline-flex min-h-12 items-center justify-center rounded-lg border border-line-strong px-6 text-[15px] font-medium text-ink ui-transition ui-press hover:border-ink-muted hover:bg-surface"
      >
        Ir para o início
      </a>
    </div>
  `,
})
export class NotFoundContentComponent {
  readonly message = input('O endereço acessado não existe.');
}

@Component({
  selector: 'app-not-found',
  imports: [NavbarComponent, SiteFooterComponent, NotFoundContentComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-dvh overflow-x-clip bg-canvas text-ink">
      <app-navbar [brand]="profile().brand" [brandSuffix]="profile().brandSuffix" [resume]="profile().resume" />
      <main id="conteudo" class="mx-auto max-w-4xl px-5 sm:px-8">
        <app-not-found-content />
      </main>
      <app-site-footer [fullName]="profile().fullName" />
    </div>
  `,
})
export class NotFoundComponent {
  protected readonly profile = inject(PortfolioService).profile;

  constructor() {
    inject(SeoService).update({
      title: 'Página não encontrada | Gabriel Duarte',
      description: 'O endereço acessado não existe.',
      path: '/404',
      index: false,
    });
  }
}
