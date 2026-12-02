import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import type { StackNetworkFocus, StackNetworkPalette, StackNetworkScene } from './stack-network.scene';

/** Fallbacks in case the theme variables are not available at runtime. */
const DEFAULT_PALETTE: StackNetworkPalette = {
  accent: '#f5a524',
  node: '#a1a1aa',
  line: '#3f3f46',
  label: '#d4d4d8',
  canvas: '#0b0b0d',
};

/**
 * Decorative WebGL network of the core stack (Three.js). `three` is loaded through a dynamic import,
 * so it never weighs on the initial bundle. The loop pauses off-screen or in hidden tabs, and with
 * `prefers-reduced-motion` a single still frame is drawn.
 */
@Component({
  selector: 'app-stack-network',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block size-full',
    'aria-hidden': 'true',
  },
  template: `
    <canvas
      #canvas
      class="block size-full transition-opacity duration-1000 ease-out"
      [style.opacity]="ready() ? 1 : 0"
    ></canvas>
  `,
})
export class StackNetworkComponent {
  /** Main technologies, drawn as large hubs. */
  readonly primary = input.required<readonly string[]>();
  /** Less-used technologies, drawn as smaller hubs. */
  readonly secondary = input<readonly string[]>([]);
  /**
   * Element whose box the sphere must fit inside (e.g. an empty column of the layout). When it is
   * hidden or absent, the sphere becomes a centered background without labels.
   */
  readonly focus = input<HTMLElement | null>(null);

  protected readonly ready = signal(false);

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly document = inject(DOCUMENT);
  private readonly cleanups: (() => void)[] = [];
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      for (const cleanup of this.cleanups.splice(0)) {
        cleanup();
      }
    });
    afterNextRender(() => void this.init());
  }

  private async init(): Promise<void> {
    const view = this.document.defaultView;
    if (!view) {
      return;
    }

    const [{ createStackNetworkScene }] = await Promise.all([
      import('./stack-network.scene'),
      // Labels are drawn into canvases, so wait for the web fonts first.
      this.document.fonts?.ready ?? Promise.resolve(),
    ]);
    if (this.destroyed) {
      return;
    }

    const host = this.host.nativeElement;
    const scene = createStackNetworkScene(this.canvas().nativeElement, {
      primary: this.primary(),
      secondary: this.secondary(),
      palette: this.readPalette(view),
      dense: view.matchMedia('(min-width: 768px)').matches,
    });
    if (!scene) {
      return;
    }
    this.cleanups.push(() => scene.dispose());
    this.runLoop(view, host, scene);
    this.ready.set(true);
  }

  private runLoop(view: Window, host: HTMLElement, scene: StackNetworkScene): void {
    const reducedMotion = view.matchMedia('(prefers-reduced-motion: reduce)');
    let onScreen = true;
    let frame = 0;
    let running = false;

    const tick = (time: number): void => {
      scene.render(time);
      frame = view.requestAnimationFrame(tick);
    };
    const update = (): void => {
      const shouldRun = onScreen && this.document.visibilityState === 'visible' && !reducedMotion.matches;
      if (shouldRun && !running) {
        running = true;
        frame = view.requestAnimationFrame(tick);
      } else if (!shouldRun && running) {
        running = false;
        view.cancelAnimationFrame(frame);
      }
      if (!running) {
        scene.render(view.performance.now()); // Keep a still frame in sync (e.g. reduced motion, resize).
      }
    };

    // Size the canvas to the host and fit the sphere inside the focus element (if visible).
    const layout = (): void => {
      const hostRect = host.getBoundingClientRect();
      const anchor = this.focus();
      const anchorRect = anchor?.getBoundingClientRect();
      const focus: StackNetworkFocus | null =
        anchorRect && anchorRect.width > 0 && anchorRect.height > 0
          ? {
              x: anchorRect.left - hostRect.left,
              y: anchorRect.top - hostRect.top,
              width: anchorRect.width,
              height: anchorRect.height,
            }
          : null;
      scene.resize(hostRect.width, hostRect.height, focus);
      if (!running) {
        scene.render(view.performance.now());
      }
    };
    const resizeObserver = new ResizeObserver(layout);
    resizeObserver.observe(host);
    const anchor = this.focus();
    if (anchor) {
      resizeObserver.observe(anchor);
    }
    layout();

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    intersectionObserver.observe(host);

    // Mouse parallax only; touch devices keep the slow auto-rotation.
    const onPointerMove = (event: PointerEvent): void => {
      if (event.pointerType === 'mouse') {
        scene.setPointer((event.clientX / view.innerWidth) * 2 - 1, (event.clientY / view.innerHeight) * 2 - 1);
      }
    };
    view.addEventListener('pointermove', onPointerMove, { passive: true });
    this.document.addEventListener('visibilitychange', update);
    reducedMotion.addEventListener('change', update);
    update();

    this.cleanups.push(() => {
      view.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      view.removeEventListener('pointermove', onPointerMove);
      this.document.removeEventListener('visibilitychange', update);
      reducedMotion.removeEventListener('change', update);
    });
  }

  /** Reads the Tailwind theme tokens so the scene always matches the design system. */
  private readPalette(view: Window): StackNetworkPalette {
    const styles = view.getComputedStyle(this.document.documentElement);
    const token = (name: string, fallback: string): string => styles.getPropertyValue(name).trim() || fallback;
    return {
      accent: token('--color-accent', DEFAULT_PALETTE.accent),
      node: token('--color-ink-muted', DEFAULT_PALETTE.node),
      line: token('--color-line-strong', DEFAULT_PALETTE.line),
      label: token('--color-ink-soft', DEFAULT_PALETTE.label),
      canvas: token('--color-canvas', DEFAULT_PALETTE.canvas),
    };
  }
}
