import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ResumeConfig } from '../../../core/models/portfolio.model';

interface NavItem {
  label: string;
  /** Section id on the home page (`/#fragment`). */
  fragment: string;
}

@Component({
  selector: 'app-navbar',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closeMenu()',
  },
  template: `
    <header
      class="sticky top-0 z-40 border-b backdrop-blur-md ui-transition duration-300"
      [class]="scrolled() || mobileMenuOpen() ? 'border-line bg-canvas/90' : 'border-transparent bg-canvas/60'"
    >
      <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <a
          routerLink="/"
          fragment="inicio"
          (click)="closeMenu()"
          class="group inline-flex min-h-11 items-center font-mono text-base font-medium text-ink ui-transition ui-press"
        >
          {{ brand()
          }}<span class="inline-block text-accent ui-transition group-hover:translate-x-0.5">{{ brandSuffix() }}</span>
        </a>

        <!-- Navegação desktop -->
        <nav aria-label="Navegação principal" class="hidden items-center gap-1 md:flex">
          @for (item of navItems; track item.fragment) {
            <a
              routerLink="/"
              [fragment]="item.fragment"
              [attr.aria-current]="activeFragment() === item.fragment ? 'location' : null"
              class="relative inline-flex min-h-11 items-center px-2 text-sm ui-transition after:absolute after:inset-x-2 lg:px-3 lg:after:inset-x-3 after:bottom-2 after:h-px after:origin-left after:bg-accent after:ui-transition after:duration-300 hover:text-ink hover:after:scale-x-100"
              [class]="activeFragment() === item.fragment ? 'text-ink after:scale-x-100' : 'text-ink-muted after:scale-x-0'"
            >
              {{ item.label }}
            </a>
          }
          @if (resume().url; as resumeUrl) {
            <a
              [href]="resumeUrl"
              target="_blank"
              rel="noopener"
              class="inline-flex min-h-11 items-center gap-1 px-2 text-sm text-ink-muted ui-transition hover:text-ink lg:px-3"
            >
              Currículo
              <span class="sr-only">(PDF, abre em nova aba)</span>
              <span aria-hidden="true" class="text-xs">↗</span>
            </a>
          }
          <a
            routerLink="/"
            fragment="contato"
            class="ml-2 inline-flex min-h-11 items-center rounded-lg border border-line-strong px-4 text-sm font-medium text-ink ui-transition ui-press hover:border-accent hover:text-accent"
          >
            Contato
          </a>
        </nav>

        <!-- Botão menu mobile (alvo de toque >= 44px) -->
        <button
          type="button"
          class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-line text-ink ui-transition ui-press hover:bg-surface md:hidden"
          [attr.aria-expanded]="mobileMenuOpen()"
          aria-controls="mobile-nav"
          [attr.aria-label]="mobileMenuOpen() ? 'Fechar menu' : 'Abrir menu'"
          (click)="toggleMenu()"
        >
          <svg
            class="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            @if (mobileMenuOpen()) {
              <path animate.enter="icon-swap" d="M6 18 18 6M6 6l12 12" />
            } @else {
              <path animate.enter="icon-swap" d="M4 7h16M4 12h16M4 17h16" />
            }
          </svg>
        </button>
      </div>

      <!--
        Menu mobile: painel sobreposto (absolute), fora do fluxo da página. Assim abrir/fechar não
        desloca as seções e a rolagem até a âncora é calculada com o layout final.
      -->
      @if (mobileMenuOpen()) {
        <nav
          id="mobile-nav"
          aria-label="Navegação mobile"
          class="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-y border-line bg-canvas px-5 py-3 md:hidden"
          animate.enter="menu-enter"
          animate.leave="menu-leave"
        >
          <ul class="flex flex-col gap-1">
            @for (item of navItems; track item.fragment; let i = $index) {
              <li animate.enter="menu-item-enter" [style.--i]="i">
                <a
                  routerLink="/"
                  [fragment]="item.fragment"
                  (click)="closeMenu()"
                  [attr.aria-current]="activeFragment() === item.fragment ? 'location' : null"
                  class="flex min-h-12 items-center gap-3 rounded-lg px-3 text-base ui-transition ui-press hover:bg-surface hover:text-ink"
                  [class]="activeFragment() === item.fragment ? 'bg-surface text-ink' : 'text-ink-soft'"
                >
                  <span
                    class="h-1.5 w-1.5 rounded-full bg-accent ui-transition"
                    [class]="activeFragment() === item.fragment ? 'scale-100 opacity-100' : 'scale-0 opacity-0'"
                    aria-hidden="true"
                  ></span>
                  {{ item.label }}
                </a>
              </li>
            }
            @if (resume().url; as resumeUrl) {
              <li animate.enter="menu-item-enter" [style.--i]="navItems.length">
                <a
                  [href]="resumeUrl"
                  target="_blank"
                  rel="noopener"
                  (click)="closeMenu()"
                  class="flex min-h-12 items-center gap-3 rounded-lg px-3 text-base text-ink-soft ui-transition ui-press hover:bg-surface hover:text-ink"
                >
                  <span class="h-1.5 w-1.5" aria-hidden="true"></span>
                  Currículo
                  <span class="sr-only">(PDF, abre em nova aba)</span>
                  <span aria-hidden="true" class="text-sm">↗</span>
                </a>
              </li>
            }
            <li class="pt-2" animate.enter="menu-item-enter" [style.--i]="navItems.length + 1">
              <a
                routerLink="/"
                fragment="contato"
                (click)="closeMenu()"
                class="flex min-h-12 items-center justify-center rounded-lg bg-accent px-3 text-base font-semibold text-canvas ui-transition ui-press hover:bg-accent-strong"
              >
                Entrar em contato
              </a>
            </li>
          </ul>
        </nav>
      }

      <!-- Progresso de leitura (scroll-driven animation, sem JS) -->
      <div class="scroll-progress" aria-hidden="true"></div>
    </header>
  `,
})
export class NavbarComponent {
  readonly brand = input.required<string>();
  readonly brandSuffix = input<string>('');
  readonly resume = input.required<ResumeConfig>();

  protected readonly mobileMenuOpen = signal(false);
  protected readonly scrolled = signal(false);
  protected readonly activeFragment = signal('');

  protected readonly navItems: NavItem[] = [
    { label: 'Projetos', fragment: 'projetos' },
    { label: 'Experiência', fragment: 'experiencia' },
    { label: 'Sobre', fragment: 'sobre' },
    { label: 'Formação', fragment: 'formacao' },
    { label: 'Tecnologias', fragment: 'tecnologias' },
  ];

  private readonly document = inject(DOCUMENT);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const view = this.document.defaultView;
      if (!view) {
        return;
      }

      // Header gains its border/background once the page leaves the top.
      const onScroll = (): void => this.scrolled.set(view.scrollY > 8);
      onScroll();
      view.addEventListener('scroll', onScroll, { passive: true });
      destroyRef.onDestroy(() => view.removeEventListener('scroll', onScroll));

      // Scroll-spy: highlight the link of the section crossing the middle of the viewport.
      if (typeof IntersectionObserver === 'undefined') {
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              this.activeFragment.set(entry.target.id);
            }
          }
        },
        { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
      );
      // The hero and contact sit outside the nav items; observing them clears the highlight there.
      for (const id of ['inicio', ...this.navItems.map((item) => item.fragment), 'contato']) {
        const section = this.document.getElementById(id);
        if (section) {
          observer.observe(section);
        }
      }
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected toggleMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}
