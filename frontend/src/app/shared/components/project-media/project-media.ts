import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { ProjectMedia } from '../../../core/models/portfolio.model';

/**
 * Renders one project image or video in a stable aspect-ratio frame (no layout shift).
 * Illustrative media is always labeled next to it. A broken image falls back to a local
 * placeholder with the project title, keeping the rest of the card usable.
 */
@Component({
  selector: 'app-project-media',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    @let item = media();
    <figure>
      <div class="relative aspect-[16/10] overflow-hidden rounded-xl border border-line bg-surface-2">
        @if (item.kind === 'image') {
          @if (!failed()) {
            <img
              [src]="item.src"
              [alt]="item.alt"
              [width]="item.width"
              [height]="item.height"
              [attr.loading]="eager() ? 'eager' : 'lazy'"
              decoding="async"
              (error)="failed.set(true)"
              class="size-full object-cover"
            />
          } @else {
            <div class="flex size-full flex-col items-center justify-center gap-2 p-4 text-center" role="img" [attr.aria-label]="item.alt">
              <span class="font-mono text-xs text-ink-muted">prévia indisponível</span>
              <span class="font-display text-xl font-semibold text-ink-soft">{{ fallbackTitle() }}</span>
            </div>
          }
        } @else {
          <video
            class="size-full object-cover"
            [poster]="item.poster"
            [attr.aria-label]="item.title"
            controls
            [muted]="true"
            playsinline
            preload="none"
          >
            <source [src]="item.src" [type]="item.mimeType" />
          </video>
        }
        @if (item.origin === 'illustrative' && compact()) {
          <span class="absolute top-2 left-2 rounded-md bg-canvas/85 px-2 py-1 font-mono text-[11px] text-ink-soft">
            Ilustrativa
          </span>
        }
      </div>
      @if (!compact()) {
        <figcaption class="mt-2 text-sm text-ink-muted">{{ item.caption }}</figcaption>
      }
      @if (item.kind === 'video' && !compact()) {
        <details class="mt-2 text-sm text-ink-muted">
          <summary class="inline-flex min-h-11 cursor-pointer items-center text-ink-soft">Descrição do vídeo</summary>
          <p class="mt-1 leading-relaxed">{{ item.transcript }}</p>
        </details>
      }
    </figure>
  `,
})
export class ProjectMediaComponent {
  readonly media = input.required<ProjectMedia>();
  /** Title shown by the fallback when an image fails to load. */
  readonly fallbackTitle = input.required<string>();
  /** Card mode: short "Ilustrativa" badge instead of the full caption. */
  readonly compact = input(false);
  /** Above-the-fold media can skip lazy loading. */
  readonly eager = input(false);

  protected readonly failed = signal(false);
}
