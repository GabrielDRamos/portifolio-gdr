import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { technologyLabel } from '../../../core/data/technologies.data';
import { ALL_PROJECTS, PortfolioService, ProjectFilter } from '../../../core/services/portfolio.service';
import { ProjectCardComponent } from '../../../shared/components/project-card/project-card';
import { RevealDirective } from '../../../shared/directives/reveal';
import { SectionHeadingComponent } from './section-heading';

@Component({
  selector: 'app-projects-section',
  imports: [SectionHeadingComponent, RevealDirective, ProjectCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="projetos" tabindex="-1" aria-labelledby="projetos-title" class="border-t border-line py-16 md:py-24">
      <div class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <app-section-heading
          appReveal
          index="01"
          label="Projetos"
          headingId="projetos-title"
          title="O que já coloquei de pé."
        />

        <!-- Filtro com rolagem horizontal no mobile; opções derivadas dos projetos publicados -->
        <div
          appReveal
          [revealDelay]="100"
          role="group"
          aria-label="Filtrar projetos por tecnologia"
          class="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 lg:justify-end"
        >
          @for (option of options(); track option.value) {
            <button
              type="button"
              (click)="select(option.value)"
              [attr.aria-pressed]="selected() === option.value"
              class="min-h-11 shrink-0 rounded-lg border px-4 text-sm font-medium ui-transition ui-press"
              [class]="
                selected() === option.value
                  ? 'border-accent bg-accent text-canvas'
                  : 'border-line-strong text-ink-soft hover:border-ink-muted hover:bg-surface hover:text-ink'
              "
            >
              {{ option.label }}
            </button>
          }
        </div>
      </div>

      <!-- Resultado do filtro anunciado sem mover o foco -->
      <p class="sr-only" aria-live="polite">{{ resultMessage() }}</p>

      @if (featured().length > 0) {
        <h3 class="mt-10 font-mono text-[13px] text-ink-muted md:mt-12">Destaques</h3>
        <ul class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <!-- Keyed by the active filter so every card re-enters (staggered) when the filter changes. -->
          @for (project of featured(); track selected() + ':' + project.slug; let i = $index) {
            <li appReveal [revealDelay]="(i % 3) * 80">
              <app-project-card [project]="project" [highlightTech]="highlight()" />
            </li>
          }
        </ul>
      }

      @if (others().length > 0) {
        <h3 class="mt-10 font-mono text-[13px] text-ink-muted">Outros projetos</h3>
        <ul class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          @for (project of others(); track selected() + ':' + project.slug; let i = $index) {
            <li appReveal [revealDelay]="(i % 3) * 80">
              <app-project-card [project]="project" [highlightTech]="highlight()" />
            </li>
          }
        </ul>
      }

      @if (featured().length === 0 && others().length === 0) {
        <p class="mt-10 rounded-2xl border border-line p-6 text-sm text-ink-muted">
          Nenhum projeto com essa tecnologia ainda.
        </p>
      }
    </section>
  `,
})
export class ProjectsSectionComponent {
  private readonly portfolio = inject(PortfolioService);

  protected readonly featured = this.portfolio.featuredProjects;
  protected readonly others = this.portfolio.otherProjects;
  protected readonly selected = this.portfolio.selectedFilter;

  protected readonly options = computed(() => [
    { value: ALL_PROJECTS as ProjectFilter, label: 'Todos' },
    ...this.portfolio.filterOptions().map((id) => ({ value: id as ProjectFilter, label: technologyLabel(id) })),
  ]);

  protected readonly highlight = computed(() => {
    const filter = this.selected();
    return filter === ALL_PROJECTS ? null : filter;
  });

  protected readonly resultMessage = computed(() => {
    const count = this.portfolio.filteredProjects().length;
    return `${count} ${count === 1 ? 'projeto exibido' : 'projetos exibidos'}.`;
  });

  protected select(filter: ProjectFilter): void {
    this.portfolio.selectFilter(filter);
  }
}
