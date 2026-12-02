import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { technologyLabel, TechnologyId } from '../../../core/data/technologies.data';
import { PortfolioProject, ProjectCategory, ProjectImage } from '../../../core/models/portfolio.model';
import { ProjectMediaComponent } from '../project-media/project-media';

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  web: 'Web',
  mobile: 'Mobile',
  fullstack: 'Fullstack',
};

@Component({
  selector: 'app-project-card',
  imports: [RouterLink, ProjectMediaComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block h-full' },
  template: `
    @let item = project();
    <article
      class="group/card flex h-full flex-col rounded-2xl border border-line bg-surface p-4 ui-transition duration-300 hover:-translate-y-1 hover:border-line-strong sm:p-5"
    >
      @if (preview(); as image) {
        <app-project-media [media]="image" [fallbackTitle]="item.title" [compact]="true" />
      }

      <div class="mt-4 flex items-center justify-between gap-3 font-mono text-xs">
        <span class="text-accent">{{ categoryLabel() }}</span>
        @if (item.year) {
          <span class="text-ink-muted">{{ item.year }}</span>
        }
      </div>

      <h3 class="mt-2 font-display text-xl font-semibold sm:text-[22px]">{{ item.title }}</h3>
      <p class="mt-2 text-[15px] leading-relaxed text-ink-soft">{{ item.summary }}</p>

      @if (item.caseStudy?.contribution; as contribution) {
        <p class="mt-3 flex gap-2.5 text-sm leading-relaxed text-ink-muted">
          <span class="text-accent" aria-hidden="true">→</span>
          <span>{{ contribution }}</span>
        </p>
      }

      <ul class="mt-4 mb-5 flex flex-wrap gap-2" aria-label="Tecnologias principais">
        @for (tech of item.technologies; track tech) {
          <li
            class="rounded-md bg-surface-2 px-2.5 py-1 font-mono text-xs ui-transition"
            [class]="tech === highlightTech() ? 'text-accent' : 'text-ink-soft'"
          >
            {{ label(tech) }}
          </li>
        }
      </ul>

      <div class="mt-auto flex flex-wrap items-center gap-x-5 border-t border-line pt-2">
        <a
          [routerLink]="['/projetos', item.slug]"
          class="group inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink ui-transition ui-press hover:text-accent"
        >
          Ver projeto
          <span class="sr-only">{{ item.title }}</span>
          <span class="inline-block ui-transition group-hover:translate-x-0.5" aria-hidden="true">→</span>
        </a>
        @for (link of externalLinks(); track link.href) {
          <a
            [href]="link.href"
            target="_blank"
            rel="noopener noreferrer"
            class="group inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-ink-muted ui-transition ui-press hover:text-accent"
          >
            {{ link.label }}
            <span class="sr-only">de {{ item.title }} (abre em nova aba)</span>
            <span
              class="inline-block ui-transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
              >↗</span
            >
          </a>
        }
      </div>
    </article>
  `,
})
export class ProjectCardComponent {
  readonly project = input.required<PortfolioProject>();
  /** Technology highlighted in the chip list (the active filter). */
  readonly highlightTech = input<TechnologyId | null>(null);

  protected readonly categoryLabel = computed(() => CATEGORY_LABELS[this.project().category]);
  /** Cards show only the first image; videos load only on the detail page. */
  protected readonly preview = computed(() =>
    this.project().media.find((media): media is ProjectImage => media.kind === 'image'),
  );
  protected readonly externalLinks = computed(() =>
    this.project().links.filter((link) => link.kind !== 'example'),
  );

  protected label(id: TechnologyId): string {
    return technologyLabel(id);
  }
}
