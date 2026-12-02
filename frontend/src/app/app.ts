import { DOCUMENT, ViewportScroller } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** Fallback when the header is not rendered yet (h-16). */
const DEFAULT_HEADER_HEIGHT = 64;
const ANCHOR_GAP = 8;

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<router-outlet />`,
})
export class App {
  constructor() {
    const document = inject(DOCUMENT);
    // Anchor scrolling lands sections just below the sticky header (measured at scroll time).
    inject(ViewportScroller).setOffset(() => {
      const header = document.querySelector('header');
      return [0, (header?.getBoundingClientRect().height ?? DEFAULT_HEADER_HEIGHT) + ANCHOR_GAP];
    });
  }
}
