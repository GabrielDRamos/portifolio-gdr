import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-site-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="border-t border-line">
      <div
        class="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-7 text-sm text-ink-muted sm:flex-row sm:justify-between sm:px-8"
      >
        <p>© {{ currentYear }} {{ fullName() }}</p>
        <p class="font-mono text-[13px]">Feito com Angular, Tailwind CSS e Three.js</p>
      </div>
    </footer>
  `,
})
export class SiteFooterComponent {
  readonly fullName = input.required<string>();
  protected readonly currentYear = new Date().getFullYear();
}
