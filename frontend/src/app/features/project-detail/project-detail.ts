import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { technologyLabel, TechnologyId } from '../../core/data/technologies.data';
import { ProjectLink } from '../../core/models/portfolio.model';
import { PortfolioService } from '../../core/services/portfolio.service';
import { SeoService } from '../../core/services/seo.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar';
import { CATEGORY_LABELS } from '../../shared/components/project-card/project-card';
import { ProjectMediaComponent } from '../../shared/components/project-media/project-media';
import { SiteFooterComponent } from '../../shared/components/site-footer/site-footer';
import { NotFoundContentComponent } from '../not-found/not-found';

interface InternalLink {
  path: string;
  fragment: string | undefined;
}

/** Reusable detail page for any published project: `/projetos/:slug`. */
@Component({
  selector: 'app-project-detail',
  imports: [RouterLink, NavbarComponent, SiteFooterComponent, ProjectMediaComponent, NotFoundContentComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-dvh overflow-x-clip bg-canvas text-ink">
      <a
        href="#conteudo"
        class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-3 focus:text-canvas"
      >
        Pular para o conteúdo
      </a>
      <app-navbar [brand]="profile().brand" [brandSuffix]="profile().brandSuffix" [resume]="profile().resume" />

      <main id="conteudo" class="mx-auto max-w-4xl px-5 pt-8 pb-16 sm:px-8 md:pt-12 md:pb-24">
        @if (project(); as item) {
          <a
            routerLink="/"
            fragment="projetos"
            class="group inline-flex min-h-11 items-center gap-2 text-sm text-ink-muted ui-transition hover:text-accent"
          >
            <span class="inline-block ui-transition group-hover:-translate-x-0.5" aria-hidden="true">←</span>
            Voltar aos projetos
          </a>

          <!-- 1. Nome, finalidade, tecnologias e links -->
          <header class="mt-6">
            <p class="flex flex-wrap gap-x-3 font-mono text-[13px]">
              <span class="text-accent">{{ categoryLabel() }}</span>
              @if (item.year) {
                <span class="text-ink-muted">{{ item.year }}</span>
              }
            </p>
            <h1 class="mt-3 font-display text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
              {{ item.title }}
            </h1>
            <p class="mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">{{ item.summary }}</p>

            <ul class="mt-6 flex flex-wrap gap-2" aria-label="Tecnologias">
              @for (tech of item.technologies; track tech) {
                <li class="rounded-md bg-surface-2 px-2.5 py-1 font-mono text-xs text-ink-soft">{{ label(tech) }}</li>
              }
            </ul>

            @if (item.links.length > 0) {
              <div class="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                @for (link of item.links; track link.href; let first = $first) {
                  @if (internal(link); as target) {
                    <a
                      [routerLink]="target.path"
                      [fragment]="target.fragment"
                      [class]="linkClass(first)"
                    >
                      {{ link.label }}
                      <span aria-hidden="true">→</span>
                    </a>
                  } @else {
                    <a [href]="link.href" target="_blank" rel="noopener noreferrer" [class]="linkClass(first)">
                      {{ link.label }}
                      <span class="sr-only">(abre em nova aba)</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  }
                }
              </div>
            }
          </header>

          <!-- 2. Imagens e vídeo (reais ou explicitamente ilustrativos) -->
          @if (item.media.length > 0) {
            <section aria-labelledby="midia-title" class="mt-12">
              <h2 id="midia-title" class="sr-only">Imagens e vídeos</h2>
              <div class="grid gap-8">
                @for (media of item.media; track media.id; let first = $first) {
                  <app-project-media [media]="media" [fallbackTitle]="item.title" [eager]="first" />
                }
              </div>
            </section>
          }

          <!-- 3 a 6. Estudo de caso: só os blocos com conteúdo confiável -->
          @if (item.caseStudy; as study) {
            <div class="mt-12 grid gap-10">
              @if (study.problem) {
                <section aria-labelledby="problema-title">
                  <h2 id="problema-title" class="font-display text-2xl font-semibold">Problema e contexto</h2>
                  <p class="mt-3 max-w-2xl text-[17px] leading-relaxed text-ink-soft">{{ study.problem }}</p>
                </section>
              }
              @if (study.contribution) {
                <section aria-labelledby="contribuicao-title">
                  <h2 id="contribuicao-title" class="font-display text-2xl font-semibold">Minha contribuição</h2>
                  <p class="mt-3 max-w-2xl text-[17px] leading-relaxed text-ink-soft">{{ study.contribution }}</p>
                </section>
              }
              @if (study.solution || study.decisions?.length) {
                <section aria-labelledby="solucao-title">
                  <h2 id="solucao-title" class="font-display text-2xl font-semibold">Solução e decisões técnicas</h2>
                  @if (study.solution) {
                    <p class="mt-3 max-w-2xl text-[17px] leading-relaxed text-ink-soft">{{ study.solution }}</p>
                  }
                  @if (study.decisions?.length) {
                    <ul class="mt-4 flex max-w-2xl flex-col gap-2.5 text-[15px] leading-relaxed text-ink-muted">
                      @for (decision of study.decisions; track $index) {
                        <li class="flex gap-2.5">
                          <span class="text-accent" aria-hidden="true">→</span>
                          <span>{{ decision }}</span>
                        </li>
                      }
                    </ul>
                  }
                </section>
              }
              @if (study.challenges?.length) {
                <section aria-labelledby="desafios-title">
                  <h2 id="desafios-title" class="font-display text-2xl font-semibold">Dificuldades</h2>
                  <ul class="mt-4 flex max-w-2xl flex-col gap-2.5 text-[15px] leading-relaxed text-ink-muted">
                    @for (challenge of study.challenges; track $index) {
                      <li class="flex gap-2.5">
                        <span class="text-accent" aria-hidden="true">→</span>
                        <span>{{ challenge }}</span>
                      </li>
                    }
                  </ul>
                </section>
              }
              @if (study.outcome) {
                <section aria-labelledby="resultado-title">
                  <h2 id="resultado-title" class="font-display text-2xl font-semibold">Resultado</h2>
                  <p class="mt-3 max-w-2xl text-[17px] leading-relaxed text-ink-soft">{{ study.outcome }}</p>
                </section>
              }
            </div>
          }

          <!-- 7. Retorno aos projetos -->
          <a
            routerLink="/"
            fragment="projetos"
            class="group mt-14 inline-flex min-h-12 items-center gap-2 rounded-lg border border-line-strong px-6 text-[15px] font-medium text-ink ui-transition ui-press hover:border-ink-muted hover:bg-surface"
          >
            <span class="inline-block ui-transition group-hover:-translate-x-0.5" aria-hidden="true">←</span>
            Ver todos os projetos
          </a>
        } @else {
          <app-not-found-content message="Este projeto não existe ou ainda não foi publicado." />
        }
      </main>

      <app-site-footer [fullName]="profile().fullName" />
    </div>
  `,
})
export class ProjectDetailComponent {
  /** Route param, bound through `withComponentInputBinding()`. */
  readonly slug = input.required<string>();

  private readonly portfolio = inject(PortfolioService);
  protected readonly profile = this.portfolio.profile;
  protected readonly project = computed(() => this.portfolio.projectBySlug(this.slug()));
  protected readonly categoryLabel = computed(() => {
    const item = this.project();
    return item ? CATEGORY_LABELS[item.category] : '';
  });

  constructor() {
    const seo = inject(SeoService);
    effect(() => {
      const item = this.project();
      if (item) {
        seo.update({
          title: `${item.title} — Projeto | Gabriel Duarte`,
          description: item.summary,
          path: `/projetos/${item.slug}`,
          type: 'article',
        });
      } else {
        seo.update({
          title: 'Projeto não encontrado | Gabriel Duarte',
          description: 'Este projeto não existe ou ainda não foi publicado.',
          path: `/projetos/${this.slug()}`,
          index: false,
        });
      }
    });
  }

  protected label(id: TechnologyId): string {
    return technologyLabel(id);
  }

  /** Internal links (`/path#fragment`) go through the router; external ones open a new tab. */
  protected internal(link: ProjectLink): InternalLink | null {
    if (!link.href.startsWith('/')) {
      return null;
    }
    const [path, fragment] = link.href.split('#');
    return { path: path || '/', fragment };
  }

  protected linkClass(primary: boolean): string {
    const base =
      'inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-6 text-[15px] ui-transition ui-press';
    return primary
      ? `${base} bg-accent font-semibold text-canvas hover:bg-accent-strong`
      : `${base} border border-line-strong font-medium text-ink hover:border-ink-muted hover:bg-surface`;
  }
}
