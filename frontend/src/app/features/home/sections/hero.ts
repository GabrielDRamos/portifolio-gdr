import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { PortfolioService } from '../../../core/services/portfolio.service';
import { SocialIconComponent } from '../../../shared/components/social-icon/social-icon';
import { StackNetworkComponent } from '../../../shared/components/stack-network/stack-network';
import { RevealDirective } from '../../../shared/directives/reveal';

interface IntroSegment {
  text: string;
  highlight: boolean;
}

@Component({
  selector: 'app-hero-section',
  imports: [SocialIconComponent, RevealDirective, StackNetworkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="inicio"
      aria-labelledby="hero-title"
      class="relative isolate flex flex-col pt-14 pb-16 sm:pt-20 md:pb-24 lg:min-h-[38rem] lg:justify-center lg:pt-28"
    >
      <!-- Espaço reservado à direita do texto (desktop): a esfera 3D é dimensionada para caber aqui. -->
      <div #networkSlot aria-hidden="true" class="pointer-events-none absolute inset-y-6 right-0 left-[38rem] hidden lg:block"></div>

      <!--
        Rede 3D da stack (Three.js), decorativa e carregada sob demanda. O canvas ocupa a largura toda
        da janela (full-bleed) para que nada seja cortado na borda do container.
      -->
      <div
        class="pointer-events-none absolute top-0 left-1/2 -z-10 h-[34rem] w-dvw -translate-x-1/2 opacity-50 [mask-image:radial-gradient(ellipse_at_50%_38%,black_20%,transparent_68%)] lg:inset-y-0 lg:h-auto lg:opacity-100 lg:[mask-image:none]"
      >
        @defer (on idle) {
          <app-stack-network
            [primary]="networkLabels()"
            [secondary]="profile().supportingStack"
            [focus]="networkSlot"
          />
        }
      </div>

      <div class="min-w-0 lg:max-w-[36rem]">
        <p
          appReveal
          class="mb-6 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[13px] text-ink-soft"
        >
          <span class="relative flex h-2 w-2" aria-hidden="true">
            <span class="absolute inset-0 rounded-full bg-online motion-safe:animate-pulse-ring"></span>
            <span class="relative h-2 w-2 rounded-full bg-online"></span>
          </span>
          {{ profile().availability }}
        </p>

        <p appReveal [revealDelay]="80" class="mb-3 font-mono text-sm text-accent">Olá, eu sou {{ profile().fullName }}</p>

        <h1
          appReveal
          [revealDelay]="140"
          id="hero-title"
          class="font-display text-[2.6rem] leading-[1.02] font-bold tracking-tight sm:text-6xl lg:text-7xl"
        >
          {{ profile().role }}.
        </h1>

        <p appReveal [revealDelay]="220" class="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted">
          <!-- Kept on one line: template whitespace between segments would render as a space before punctuation. -->
          @for (segment of introSegments(); track $index) {<span [class.font-semibold]="segment.highlight" [class.text-ink]="segment.highlight">{{ segment.text }}</span>}
        </p>

        <div appReveal [revealDelay]="300" class="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a
            [href]="'mailto:' + profile().email"
            class="inline-flex min-h-12 items-center justify-center rounded-lg bg-accent px-6 text-[15px] font-semibold text-canvas ui-transition ui-press hover:bg-accent-strong"
          >
            Entrar em contato
          </a>
          <a
            href="#experiencia"
            class="group inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-line-strong px-6 text-[15px] font-medium text-ink ui-transition ui-press hover:border-ink-muted hover:bg-surface"
          >
            Ver experiência
            <span class="inline-block ui-transition group-hover:translate-y-0.5" aria-hidden="true">↓</span>
          </a>
          <div class="flex gap-3">
            @for (social of profile().socials; track social.label) {
              <a
                [href]="social.url"
                target="_blank"
                rel="noopener noreferrer"
                [attr.aria-label]="social.label"
                class="inline-flex h-12 w-12 items-center justify-center rounded-lg border border-line-strong text-ink ui-transition ui-press hover:-translate-y-0.5 hover:border-accent hover:text-accent"
              >
                <app-social-icon [icon]="social.icon" />
              </a>
            }
          </div>
        </div>
      </div>
    </section>
  `,
})
export class HeroSectionComponent {
  protected readonly profile = inject(PortfolioService).profile;

  /** Hubs of the 3D network: the core stack technologies. */
  protected readonly networkLabels = computed(() => this.profile().coreStack.map((tech) => tech.name));

  /** Splits the intro so each core technology name can be emphasized. */
  protected readonly introSegments = computed<IntroSegment[]>(() => {
    const { intro, coreStack } = this.profile();
    const names = coreStack.map((tech) => tech.name);
    if (names.length === 0) {
      return [{ text: intro, highlight: false }];
    }
    const escaped = names.map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const pattern = new RegExp(`(${escaped.join('|')})`);
    return intro
      .split(pattern)
      .filter((text) => text.length > 0)
      .map((text) => ({ text, highlight: names.includes(text) }));
  });
}
