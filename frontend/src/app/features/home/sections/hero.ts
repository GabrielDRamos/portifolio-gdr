import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PortfolioService } from '../../../core/services/portfolio.service';
import { SocialIconComponent } from '../../../shared/components/social-icon/social-icon';
import { ArchitectureDemoComponent } from '../../architecture-demo/architecture-demo';

interface IntroSegment {
  text: string;
  highlight: boolean;
}

/**
 * Presentation + interactive architecture demo. Title, description and actions are plain HTML and
 * never wait for the 3D scene. Desktop: two columns. Mobile: text, actions and the demo stacked in
 * separate areas (the scene is never behind the text).
 */
@Component({
  selector: 'app-hero-section',
  imports: [RouterLink, SocialIconComponent, ArchitectureDemoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="inicio"
      aria-labelledby="hero-title"
      class="grid items-start gap-12 pt-12 pb-16 sm:pt-16 md:pb-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14 lg:pt-20"
    >
      <div class="min-w-0 lg:sticky lg:top-28 lg:pt-6">
        <p class="hero-enter font-mono text-sm text-accent">Olá, eu sou {{ profile().fullName }}.</p>

        <h1
          id="hero-title"
          class="hero-enter mt-4 font-display text-[2.6rem] leading-[1.02] font-bold tracking-tight sm:text-6xl lg:text-[3.25rem] xl:text-6xl"
          style="--enter-delay: 60ms"
        >
          {{ profile().role }}.
        </h1>

        <p
          class="hero-enter mt-4 font-display text-xl font-medium tracking-tight text-ink-soft sm:text-2xl"
          style="--enter-delay: 120ms"
        >
          {{ profile().specialty }}.
        </p>

        <p class="hero-enter mt-6 max-w-xl text-lg leading-relaxed text-ink-muted" style="--enter-delay: 180ms">
          <!-- Kept on one line: template whitespace between segments would render as a space before punctuation. -->
          @for (segment of introSegments(); track $index) {<span [class.font-semibold]="segment.highlight" [class.text-ink]="segment.highlight">{{ segment.text }}</span>}
        </p>

        <div class="hero-enter mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap" style="--enter-delay: 240ms">
          <a
            routerLink="/"
            fragment="projetos"
            class="group inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-accent px-6 text-[15px] font-semibold text-canvas ui-transition ui-press hover:bg-accent-strong"
          >
            Ver projetos
            <span class="inline-block ui-transition group-hover:translate-y-0.5" aria-hidden="true">↓</span>
          </a>
          @if (profile().resume.url; as resumeUrl) {
            <a
              [href]="resumeUrl"
              [attr.download]="profile().resume.downloadName"
              class="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-line-strong px-6 text-[15px] font-medium text-ink ui-transition ui-press hover:border-ink-muted hover:bg-surface"
            >
              <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14" />
              </svg>
              Baixar currículo
              <span class="sr-only">(PDF)</span>
            </a>
          } @else {
            <a
              routerLink="/"
              fragment="experiencia"
              class="inline-flex min-h-12 items-center justify-center rounded-lg border border-line-strong px-6 text-[15px] font-medium text-ink ui-transition ui-press hover:border-ink-muted hover:bg-surface"
            >
              Ver experiência
            </a>
          }
        </div>

        <ul class="hero-enter mt-5 flex gap-3" aria-label="Perfis profissionais" style="--enter-delay: 300ms">
          @for (social of profile().socials; track social.label) {
            <li>
              <a
                [href]="social.url"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex h-12 w-12 items-center justify-center rounded-lg border border-line-strong text-ink ui-transition ui-press hover:-translate-y-0.5 hover:border-accent hover:text-accent"
              >
                <app-social-icon [icon]="social.icon" />
                <span class="sr-only">{{ social.label }} (abre em nova aba)</span>
              </a>
            </li>
          }
        </ul>
      </div>

      <!-- Destino de /#arquitetura (link de exemplo do projeto Portfólio). -->
      <div id="arquitetura" tabindex="-1" class="hero-enter min-w-0" style="--enter-delay: 160ms">
        <app-architecture-demo />
      </div>
    </section>
  `,
})
export class HeroSectionComponent {
  protected readonly profile = inject(PortfolioService).profile;

  /** Splits the intro so the main technologies can be emphasized. */
  protected readonly introSegments = computed<IntroSegment[]>(() => {
    const { intro, introHighlights } = this.profile();
    if (introHighlights.length === 0) {
      return [{ text: intro, highlight: false }];
    }
    // Longest first, so a longer term wins over a shorter one it contains.
    const escaped = [...introHighlights]
      .sort((a, b) => b.length - a.length)
      .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return intro
      .split(new RegExp(`(${escaped.join('|')})`))
      .filter((text) => text.length > 0)
      .map((text) => ({ text, highlight: introHighlights.includes(text) }));
  });
}
