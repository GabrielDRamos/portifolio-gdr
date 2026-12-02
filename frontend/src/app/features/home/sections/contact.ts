import { ChangeDetectionStrategy, Component, DestroyRef, DOCUMENT, inject, signal } from '@angular/core';
import { PortfolioService } from '../../../core/services/portfolio.service';
import { SocialIconComponent } from '../../../shared/components/social-icon/social-icon';
import { RevealDirective } from '../../../shared/directives/reveal';

type CopyState = 'idle' | 'copied' | 'failed';

@Component({
  selector: 'app-contact-section',
  imports: [RevealDirective, SocialIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="contato"
      tabindex="-1"
      aria-labelledby="contato-title"
      class="flex flex-col gap-8 border-t border-line py-16 md:flex-row md:items-center md:justify-between md:py-24"
    >
      <div appReveal class="min-w-0">
        <h2
          id="contato-title"
          class="font-display text-3xl leading-tight font-semibold tracking-tight sm:text-[40px]"
        >
          Vamos construir algo juntos?
        </h2>
        <p class="mt-3 text-[17px] text-ink-muted">{{ profile().contactMessage }}</p>
        <!-- O endereço fica visível e selecionável mesmo sem a cópia automática. -->
        <p class="mt-4 font-mono text-[15px] break-all text-ink-soft select-all">{{ profile().email }}</p>
      </div>

      <div appReveal [revealDelay]="120" class="flex shrink-0 flex-col gap-3 sm:min-w-72">
        <a
          [href]="'mailto:' + profile().email"
          class="group inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-accent px-6 text-[15px] font-semibold text-canvas ui-transition ui-press hover:bg-accent-strong"
        >
          Enviar e-mail
          <span class="inline-block ui-transition group-hover:translate-x-1" aria-hidden="true">→</span>
        </a>
        <button
          type="button"
          (click)="copyEmail()"
          class="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-line-strong px-6 text-[15px] font-medium text-ink ui-transition ui-press hover:border-ink-muted hover:bg-surface"
        >
          {{ copyState() === 'copied' ? 'E-mail copiado ✓' : 'Copiar e-mail' }}
        </button>
        <!-- Feedback anunciado por leitores de tela, sem mover o foco. -->
        <p class="sr-only" aria-live="polite">
          @switch (copyState()) {
            @case ('copied') {
              E-mail copiado para a área de transferência.
            }
            @case ('failed') {
              Não foi possível copiar. Selecione o endereço exibido.
            }
          }
        </p>
        @if (copyState() === 'failed') {
          <p class="text-sm text-ink-muted">Não foi possível copiar. Selecione o endereço acima.</p>
        }
        <div class="flex gap-3">
          @if (profile().resume.url; as resumeUrl) {
            <a
              [href]="resumeUrl"
              [attr.download]="profile().resume.downloadName"
              class="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg border border-line-strong px-4 text-[15px] font-medium text-ink ui-transition ui-press hover:border-accent hover:text-accent"
            >
              Baixar currículo
              <span class="sr-only">(PDF)</span>
              <span aria-hidden="true">↓</span>
            </a>
          }
          @for (social of profile().socials; track social.label) {
            <a
              [href]="social.url"
              target="_blank"
              rel="noopener noreferrer"
              [attr.aria-label]="social.label"
              class="inline-flex h-12 w-12 items-center justify-center rounded-lg border border-line-strong text-ink ui-transition ui-press hover:border-accent hover:text-accent"
            >
              <app-social-icon [icon]="social.icon" />
            </a>
          }
        </div>
      </div>
    </section>
  `,
})
export class ContactSectionComponent {
  protected readonly profile = inject(PortfolioService).profile;
  protected readonly copyState = signal<CopyState>('idle');

  private readonly document = inject(DOCUMENT);
  private resetTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.resetTimer));
  }

  protected async copyEmail(): Promise<void> {
    const clipboard = this.document.defaultView?.navigator.clipboard;
    try {
      if (!clipboard) {
        throw new Error('Clipboard API unavailable');
      }
      await clipboard.writeText(this.profile().email);
      this.copyState.set('copied');
    } catch {
      this.copyState.set('failed');
    }
    clearTimeout(this.resetTimer);
    this.resetTimer = setTimeout(() => this.copyState.set('idle'), 4000);
  }
}
