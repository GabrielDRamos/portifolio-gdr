import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import type { ArchitecturePalette, ArchitectureScene, LabelPositions } from './architecture-scene';
import {
  activeNodes,
  ARCHITECTURE_CONNECTIONS,
  ARCHITECTURE_NODES,
  ArchitectureNodeId,
  ArchitectureSimulation,
  connectionKey,
  DEMO_REQUEST_ID,
  hopAt,
  SIMULATION_STEPS,
  SimulationSnapshot,
} from './architecture-simulation';

/** Graphics availability, kept apart from the simulation state. */
type GraphicsMode = 'static' | 'loading' | '3d' | 'failed';

type PrimaryIcon = 'play' | 'pause' | 'next' | 'replay';

interface Point {
  x: number;
  y: number;
}

/** Breakpoint of the two-column hero (Tailwind `lg`): the 3D view starts on its own from here. */
const DESKTOP_QUERY = '(min-width: 64rem)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** Used only if the theme variables cannot be read at runtime. */
const FALLBACK_PALETTE: ArchitecturePalette = {
  accent: '#f5a524',
  body: '#1c1c21',
  edge: '#3f3f46',
  ink: '#f4f4f5',
  inkMuted: '#a1a1aa',
};

/**
 * HTML diagram (default on small screens, while 3D loads and as the fallback): same components and
 * positions as the 3D scene, in % of the 16:9 area. Every connection is horizontal or vertical.
 */
const STATIC_LAYOUT: Record<ArchitectureNodeId, Point> = {
  angular: { x: 15, y: 27 },
  api: { x: 50, y: 27 },
  database: { x: 85, y: 27 },
  queue: { x: 50, y: 73 },
  worker: { x: 85, y: 73 },
};
const STATIC_BOX = { width: 26, height: 24 };

/** Point where a connection leaves the box of `from` toward `toward`. */
function borderPoint(from: ArchitectureNodeId, toward: ArchitectureNodeId): Point {
  const a = STATIC_LAYOUT[from];
  const b = STATIC_LAYOUT[toward];
  return a.y === b.y
    ? { x: a.x + Math.sign(b.x - a.x) * (STATIC_BOX.width / 2), y: a.y }
    : { x: a.x, y: a.y + Math.sign(b.y - a.y) * (STATIC_BOX.height / 2) };
}

function isNodeId(value: unknown): value is ArchitectureNodeId {
  return typeof value === 'string' && Object.hasOwn(STATIC_LAYOUT, value);
}

/**
 * "Como uma solicitação vira um relatório": interactive, local and conceptual architecture demo.
 * Layers: `ArchitectureSimulation` (steps, no Angular/Three), this component (controls, texts,
 * graphics availability) and `architecture-scene` (Three.js adapter, loaded on demand).
 */
@Component({
  selector: 'app-architecture-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <section
      aria-labelledby="architecture-demo-title"
      class="overflow-hidden rounded-2xl border border-line bg-surface/70"
    >
      <div class="px-5 pt-5 pb-4 sm:px-6">
        <p class="font-mono text-xs tracking-wide text-accent">Demonstração interativa de arquitetura</p>
        <h2
          id="architecture-demo-title"
          class="mt-2 font-display text-xl leading-snug font-semibold tracking-tight text-ink sm:text-2xl"
        >
          Como uma solicitação vira um relatório.
        </h2>
        <p class="mt-1.5 text-sm leading-relaxed text-ink-muted">
          Simulação local e conceitual: nenhuma requisição real é feita.
        </p>
      </div>

      <!--
        Área visual com dimensões reservadas (sem deslocar o layout ao carregar o 3D). Decorativa para
        leitores de tela: o conteúdo equivalente está nos textos e botões abaixo.
      -->
      <div
        #stage
        aria-hidden="true"
        class="relative aspect-[16/9] border-y border-line bg-canvas/60"
        (click)="onStageClick($event)"
      >
        <div #canvasHost class="absolute inset-0"></div>

        @if (mode() === '3d') {
          @for (label of sceneLabels(); track label.id) {
            <span
              [attr.data-node]="label.id"
              class="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-md border px-1.5 py-0.5 font-mono text-[11px] whitespace-nowrap ui-transition sm:text-xs"
              [class]="
                selected() === label.id
                  ? 'border-ink bg-canvas text-ink'
                  : activeIds().has(label.id)
                    ? 'border-accent/60 bg-canvas/90 text-accent'
                    : 'border-transparent bg-canvas/70 text-ink-soft hover:text-ink'
              "
              [style.left.%]="label.x"
              [style.top.%]="label.y"
            >
              {{ label.text }}
            </span>
          }
        } @else {
          @for (edge of staticEdges; track edge.key) {
            <span
              class="absolute rounded-full ui-transition"
              [class]="activeEdges().has(edge.key) ? 'bg-accent' : 'bg-line-strong'"
              [style.left]="edge.left"
              [style.top]="edge.top"
              [style.width]="edge.width"
              [style.height]="edge.height"
            ></span>
          }
          @for (node of nodes; track node.id) {
            <span
              [attr.data-node]="node.id"
              class="absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg border px-1 text-center text-[11px] leading-tight font-medium ui-transition sm:text-xs"
              [class]="
                activeIds().has(node.id)
                  ? 'border-accent bg-accent/10 text-ink'
                  : 'border-line-strong bg-surface-2 text-ink-soft hover:border-ink-muted'
              "
              [class.ring-2]="selected() === node.id"
              [class.ring-ink]="selected() === node.id"
              [style.left.%]="staticLayout[node.id].x"
              [style.top.%]="staticLayout[node.id].y"
              [style.width.%]="staticBox.width"
              [style.height.%]="staticBox.height"
            >
              {{ node.label }}
            </span>
          }
        }

        <!-- Mensagem em trânsito no diagrama HTML; posicionada direto no DOM pelo loop (sem detecção de mudanças por quadro). -->
        <span
          #staticPacket
          class="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent opacity-0 ring-4 ring-accent/25"
          [class.hidden]="mode() === '3d'"
        ></span>
      </div>

      <div class="flex min-h-12 items-center justify-between gap-x-3 border-b border-line px-5 sm:px-6">
        <p class="hidden py-2 font-mono text-[11px] text-ink-muted sm:block">{{ viewCaption() }}</p>
        <button
          type="button"
          class="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-ink-soft ui-transition hover:text-accent aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:text-ink-soft sm:-mr-2 sm:ml-0"
          [attr.aria-disabled]="mode() === 'loading' || mode() === 'failed' ? 'true' : null"
          (click)="toggleView()"
        >
          <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 2 3 7v10l9 5 9-5V7z" />
            <path d="m3 7 9 5 9-5M12 12v10" />
          </svg>
          {{ viewToggleLabel() }}
        </button>
      </div>

      <div class="px-5 pt-4 pb-5 sm:px-6">
        <!-- Progresso textual + segmentos (o texto não depende de cor). -->
        <div class="flex items-center justify-between gap-3 font-mono text-xs text-ink-muted" aria-hidden="true">
          <span>{{ progressText() }}</span>
          <span [class.text-accent]="status() === 'running'" [class.text-online]="status() === 'completed'">
            {{ statusText() }}
          </span>
        </div>
        <div class="mt-2 grid grid-cols-9 gap-1" aria-hidden="true">
          @for (step of steps; track step.number) {
            <span
              class="h-1 rounded-full ui-transition"
              [class.bg-accent]="$index <= stepIndex()"
              [class.bg-line-strong]="$index > stepIndex()"
            ></span>
          }
        </div>

        <!-- Única região anunciada: muda somente quando a etapa muda (nunca a cada quadro). -->
        <div class="mt-4 min-h-[4.75rem]" aria-live="polite" aria-atomic="true">
          @if (currentStep(); as step) {
            <p class="sr-only">Etapa {{ stepIndex() + 1 }} de {{ steps.length }}.</p>
            <p class="flex gap-2 text-[15px] leading-snug text-ink">
              @if (status() === 'completed') {
                <svg class="mt-0.5 size-4 shrink-0 text-online" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              }
              <span>{{ step.message }}</span>
            </p>
            <p class="mt-1.5 font-mono text-xs text-accent">{{ step.detail }}</p>
          } @else {
            <p class="text-[15px] leading-snug text-ink-soft">
              Execute a demonstração para acompanhar a solicitação {{ requestId }}, da interface ao relatório pronto.
            </p>
          }
        </div>

        <!-- Primary action on its own row: its label changes with the state without moving the others. -->
        <div class="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            class="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-canvas ui-transition ui-press hover:bg-accent-strong"
            (click)="primaryAction()"
          >
            <svg class="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              @switch (primary().icon) {
                @case ('pause') {
                  <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
                }
                @case ('next') {
                  <path d="M5 5.5v13l9-6.5zM15.5 5.5H19v13h-3.5z" />
                }
                @case ('replay') {
                  <path d="M12 5a7 7 0 1 1-6.6 4.7l1.9.6A5 5 0 1 0 12 7v3L7.5 6 12 2z" />
                }
                @default {
                  <path d="M7 4.5v15L19.5 12z" />
                }
              }
            </svg>
            {{ primary().label }}
          </button>
          @if (!reducedMotion()) {
            <button
              type="button"
              class="inline-flex min-h-11 items-center justify-center rounded-lg border border-line-strong px-4 text-sm font-medium text-ink ui-transition ui-press hover:border-ink-muted hover:bg-surface-2 aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:border-line-strong aria-disabled:hover:bg-transparent"
              [attr.aria-disabled]="canStepManually() ? null : 'true'"
              (click)="stepManually()"
            >
              Próxima etapa
            </button>
          }
          <button
            type="button"
            class="inline-flex min-h-11 items-center justify-center rounded-lg border border-line-strong px-4 text-sm font-medium text-ink ui-transition ui-press hover:border-ink-muted hover:bg-surface-2 aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:border-line-strong aria-disabled:hover:bg-transparent"
            [class.col-span-2]="reducedMotion()"
            [attr.aria-disabled]="status() === 'idle' ? 'true' : null"
            (click)="restart()"
          >
            Reiniciar
          </button>
        </div>

        <div class="mt-6">
          <p id="architecture-components-label" class="font-mono text-xs text-ink-muted">Componentes</p>
          <div role="group" aria-labelledby="architecture-components-label" class="mt-2 flex flex-wrap gap-2">
            @for (node of nodes; track node.id) {
              <button
                type="button"
                class="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-3 text-sm text-ink-soft ui-transition ui-press hover:border-line-strong hover:text-ink aria-pressed:border-ink aria-pressed:bg-surface-2 aria-pressed:text-ink"
                [attr.aria-pressed]="selected() === node.id"
                aria-controls="architecture-component-detail"
                (click)="toggleNode(node.id)"
              >
                <span
                  class="size-1.5 rounded-full ui-transition"
                  [class]="activeIds().has(node.id) ? 'bg-accent' : 'bg-line-strong'"
                  aria-hidden="true"
                ></span>
                {{ node.label }}
              </button>
            }
          </div>
          <div
            id="architecture-component-detail"
            class="mt-3 min-h-[5.5rem] rounded-xl border border-line bg-canvas/50 px-4 py-3"
          >
            @if (selectedNode(); as node) {
              <p class="text-sm font-semibold text-ink">{{ node.label }}</p>
              <p class="mt-1 text-sm leading-relaxed text-ink-muted">{{ node.role }}</p>
              @if (node.note) {
                <p class="mt-2 text-xs leading-relaxed text-ink-muted">{{ node.note }}</p>
              }
            } @else {
              <p class="text-sm leading-relaxed text-ink-muted">
                Selecione um componente, aqui ou no diagrama, para ler a função dele. A demonstração continua de onde
                está.
              </p>
            }
          </div>
        </div>

        <details class="group mt-5 border-t border-line pt-2">
          <summary
            class="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-medium text-ink-soft ui-transition hover:text-ink [&::-webkit-details-marker]:hidden"
          >
            <svg class="size-4 ui-transition group-open:rotate-90" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
            Ver o roteiro completo
          </summary>
          <ol class="mt-2 space-y-3 pb-1">
            @for (step of steps; track step.number) {
              <li
                class="grid grid-cols-[1.75rem_1fr] gap-x-2 text-sm leading-snug"
                [attr.aria-current]="$index === stepIndex() ? 'step' : null"
              >
                <span
                  class="font-mono text-xs leading-5"
                  [class.text-accent]="$index === stepIndex()"
                  [class.text-ink-muted]="$index !== stepIndex()"
                >
                  {{ step.number }}
                </span>
                <span [class.text-ink]="$index === stepIndex()" [class.text-ink-muted]="$index !== stepIndex()">
                  {{ step.message }}
                  <span class="mt-0.5 block font-mono text-[11px] text-ink-muted">{{ step.detail }}</span>
                </span>
              </li>
            }
          </ol>
        </details>
      </div>
    </section>
  `,
})
export class ArchitectureDemoComponent {
  protected readonly nodes = ARCHITECTURE_NODES;
  protected readonly steps = SIMULATION_STEPS.map((step, index) => ({
    ...step,
    number: String(index + 1).padStart(2, '0'),
  }));
  protected readonly requestId = DEMO_REQUEST_ID;
  protected readonly staticLayout = STATIC_LAYOUT;
  protected readonly staticBox = STATIC_BOX;
  /** Connections of the HTML diagram, from border to border (2px lines). */
  protected readonly staticEdges = ARCHITECTURE_CONNECTIONS.map(([a, b]) => {
    const start = borderPoint(a, b);
    const end = borderPoint(b, a);
    const horizontal = start.y === end.y;
    const left = Math.min(start.x, end.x);
    const top = Math.min(start.y, end.y);
    return {
      key: connectionKey(a, b),
      left: horizontal ? `${left}%` : `calc(${left}% - 1px)`,
      top: horizontal ? `calc(${top}% - 1px)` : `${top}%`,
      width: horizontal ? `${Math.abs(end.x - start.x)}%` : '2px',
      height: horizontal ? '2px' : `${Math.abs(end.y - start.y)}%`,
    };
  });

  private readonly controller = new ArchitectureSimulation();

  /** Updated only when the step or the run status changes (never per frame). */
  protected readonly snapshot = signal<SimulationSnapshot>(this.controller.snapshot);
  protected readonly selected = signal<ArchitectureNodeId | null>(null);
  protected readonly reducedMotion = signal(false);
  protected readonly mode = signal<GraphicsMode>('static');
  private readonly labelPositions = signal<LabelPositions | null>(null);
  private readonly hovered = signal<ArchitectureNodeId | null>(null);

  protected readonly status = computed(() => this.snapshot().status);
  protected readonly stepIndex = computed(() => this.snapshot().stepIndex);
  protected readonly currentStep = computed(() => this.steps[this.stepIndex()] ?? null);
  protected readonly activeIds = computed(() => activeNodes(this.currentStep() ?? undefined));
  protected readonly activeEdges = computed(
    () => new Set((this.currentStep()?.hops ?? []).map((hop) => connectionKey(hop.from, hop.to))),
  );
  protected readonly selectedNode = computed(() => this.nodes.find((node) => node.id === this.selected()) ?? null);
  protected readonly sceneLabels = computed(() => {
    const positions = this.labelPositions();
    return positions ? this.nodes.map((node) => ({ id: node.id, text: node.label, ...positions[node.id] })) : [];
  });
  protected readonly canStepManually = computed(() => this.status() === 'idle' || this.status() === 'paused');

  /** One stable button whose action follows the state (focus never jumps between buttons). */
  protected readonly primary = computed<{ label: string; icon: PrimaryIcon }>(() => {
    const status = this.status();
    if (status === 'running') {
      return { label: 'Pausar', icon: 'pause' };
    }
    if (status === 'completed') {
      return { label: 'Executar novamente', icon: 'replay' };
    }
    if (this.reducedMotion()) {
      return { label: status === 'idle' ? 'Iniciar por etapas' : 'Próxima etapa', icon: 'next' };
    }
    return { label: status === 'idle' ? 'Executar demonstração' : 'Continuar', icon: 'play' };
  });

  protected readonly progressText = computed(() => {
    const index = this.stepIndex();
    return index < 0 ? `${this.steps.length} etapas` : `Etapa ${index + 1} de ${this.steps.length}`;
  });

  protected readonly statusText = computed(() => {
    switch (this.status()) {
      case 'running':
        return 'Em execução';
      case 'paused':
        return this.reducedMotion() ? 'Avanço manual' : 'Pausada';
      case 'completed':
        return 'Concluída';
      default:
        return 'Pronta';
    }
  });

  protected readonly viewCaption = computed(() => {
    switch (this.mode()) {
      case 'loading':
        return 'Carregando a visualização 3D…';
      case '3d':
        return 'Visualização 3D';
      default:
        return 'Diagrama simplificado'; // Also the fallback when WebGL is unavailable.
    }
  });

  protected readonly viewToggleLabel = computed(() => {
    switch (this.mode()) {
      case 'loading':
        return 'Carregando…';
      case '3d':
        return 'Usar diagrama simplificado';
      case 'failed':
        return '3D indisponível';
      default:
        return 'Ativar visualização 3D';
    }
  });

  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly canvasHost = viewChild.required<ElementRef<HTMLElement>>('canvasHost');
  private readonly staticPacket = viewChild.required<ElementRef<HTMLElement>>('staticPacket');
  private readonly document = inject(DOCUMENT);

  private view: Window | null = null;
  private scene: ArchitectureScene | null = null;
  private teardownScene: (() => void) | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private frameId = 0;
  private lastFrameTime: number | null = null;
  private destroyed = false;
  private readonly cleanups: (() => void)[] = [];

  constructor() {
    this.cleanups.push(
      this.controller.subscribe((snapshot) => {
        this.snapshot.set(snapshot);
        this.requestFrame();
      }),
    );
    inject(DestroyRef).onDestroy(() => this.destroy());
    afterNextRender(() => this.init());
  }

  protected primaryAction(): void {
    const status = this.controller.snapshot.status;
    if (status === 'running') {
      this.controller.pause();
    } else if (this.reducedMotion()) {
      this.controller.next(); // Manual steps: highlights change without continuous movement.
    } else if (status === 'paused') {
      this.controller.resume();
    } else {
      this.controller.start(); // Ignored by the controller while a run is in progress.
    }
  }

  protected stepManually(): void {
    if (this.canStepManually()) {
      this.controller.next();
    }
  }

  protected restart(): void {
    if (this.status() !== 'idle') {
      this.controller.reset();
    }
  }

  /** Same action for the HTML buttons, the diagram and the 3D canvas. Never touches the run. */
  protected toggleNode(id: ArchitectureNodeId): void {
    this.selected.update((current) => (current === id ? null : id));
    this.requestFrame();
  }

  protected toggleView(): void {
    const mode = this.mode();
    if (mode === 'static') {
      void this.enable3d();
    } else if (mode === '3d') {
      this.disable3d('static');
    }
  }

  protected onStageClick(event: MouseEvent): void {
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-node]') : null;
    const fromElement = target?.dataset['node'];
    if (isNodeId(fromElement)) {
      this.toggleNode(fromElement);
      return;
    }
    if (this.scene && this.canvas) {
      const rect = this.canvas.getBoundingClientRect();
      const picked = this.scene.pick(event.clientX - rect.left, event.clientY - rect.top, rect.width, rect.height);
      if (picked) {
        this.toggleNode(picked);
      }
    }
  }

  private init(): void {
    const view = this.document.defaultView;
    if (!view || this.destroyed) {
      return;
    }
    this.view = view;

    // Preference changes during the session keep the run consistent: no movement once reduced.
    const reducedMotion = view.matchMedia(REDUCED_MOTION_QUERY);
    const applyMotionPreference = (): void => {
      this.reducedMotion.set(reducedMotion.matches);
      if (reducedMotion.matches) {
        this.controller.pause();
      }
    };
    applyMotionPreference();
    reducedMotion.addEventListener('change', applyMotionPreference);

    // Hidden tab or scene out of view: stop working and pause; the user resumes with "Continuar".
    const onVisibilityChange = (): void => {
      if (this.document.visibilityState === 'hidden') {
        this.controller.pause();
      }
    };
    this.document.addEventListener('visibilitychange', onVisibilityChange);
    const intersection = new IntersectionObserver(([entry]) => {
      if (entry && !entry.isIntersecting) {
        this.controller.pause();
      }
    });
    intersection.observe(this.stage().nativeElement);

    this.cleanups.push(() => {
      reducedMotion.removeEventListener('change', applyMotionPreference);
      this.document.removeEventListener('visibilitychange', onVisibilityChange);
      intersection.disconnect();
    });

    // Desktop: the 3D view loads by itself once the browser is idle; the HTML is usable before that.
    if (view.matchMedia(DESKTOP_QUERY).matches) {
      if (typeof view.requestIdleCallback === 'function') {
        const handle = view.requestIdleCallback(() => void this.enable3d(), { timeout: 2000 });
        this.cleanups.push(() => view.cancelIdleCallback(handle));
      } else {
        const handle = view.setTimeout(() => void this.enable3d(), 300);
        this.cleanups.push(() => view.clearTimeout(handle));
      }
    }
  }

  private async enable3d(): Promise<void> {
    const view = this.view;
    if (!view || this.destroyed || this.mode() !== 'static') {
      return;
    }
    this.mode.set('loading');

    let createScene: (typeof import('./architecture-scene'))['createArchitectureScene'];
    try {
      ({ createArchitectureScene: createScene } = await import('./architecture-scene'));
    } catch {
      if (!this.destroyed) {
        this.mode.set('failed');
      }
      return;
    }
    // Destroyed (or switched back) while three.js was loading: never create a scene afterwards.
    if (this.destroyed || this.mode() !== 'loading') {
      return;
    }

    // A fresh canvas per activation: a WebGL context that was released cannot be reused.
    const canvas = this.document.createElement('canvas');
    canvas.className = 'block size-full';
    this.canvasHost().nativeElement.appendChild(canvas);
    const scene = createScene(canvas, this.readPalette(view));
    if (!scene) {
      canvas.remove();
      this.mode.set('failed');
      return;
    }

    const host = this.canvasHost().nativeElement;
    const layout = (): void => {
      const { width, height } = host.getBoundingClientRect();
      this.labelPositions.set(scene.resize(width, height));
      this.requestFrame();
    };
    const resizeObserver = new ResizeObserver(layout);
    resizeObserver.observe(host);

    // Hover only reinforces identification (mouse); no information depends on it.
    const onPointerMove = (event: PointerEvent): void => {
      if (event.pointerType !== 'mouse') {
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const id = scene.pick(event.clientX - rect.left, event.clientY - rect.top, rect.width, rect.height);
      if (id !== this.hovered()) {
        this.hovered.set(id);
        canvas.style.cursor = id ? 'pointer' : '';
        this.requestFrame();
      }
    };
    const onPointerLeave = (): void => {
      if (this.hovered() !== null) {
        this.hovered.set(null);
        canvas.style.cursor = '';
        this.requestFrame();
      }
    };
    const onContextLost = (event: Event): void => {
      event.preventDefault();
      this.disable3d('failed');
    };
    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('webglcontextlost', onContextLost);

    this.scene = scene;
    this.canvas = canvas;
    this.teardownScene = () => {
      resizeObserver.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      scene.dispose();
      canvas.remove();
    };
    this.mode.set('3d');
    layout();
  }

  private disable3d(next: 'static' | 'failed'): void {
    this.teardownScene?.();
    this.teardownScene = null;
    this.scene = null;
    this.canvas = null;
    this.labelPositions.set(null);
    this.hovered.set(null);
    this.mode.set(next);
    this.requestFrame();
  }

  /** Single animation loop: alive only while a run is animating or a redraw is pending. */
  private requestFrame(): void {
    if (this.view && !this.destroyed && this.frameId === 0) {
      this.frameId = this.view.requestAnimationFrame(this.onFrame);
    }
  }

  private readonly onFrame = (time: number): void => {
    this.frameId = 0;
    if (this.controller.isAnimating) {
      if (this.lastFrameTime !== null) {
        // Capped so a long frame (jank) skips a little of the animation instead of whole steps.
        this.controller.tick(Math.min(time - this.lastFrameTime, 250));
      }
      this.lastFrameTime = this.controller.isAnimating ? time : null;
    } else {
      this.lastFrameTime = null;
    }
    this.draw(time);
    if (this.controller.isAnimating) {
      this.requestFrame();
    }
  };

  private draw(time: number): void {
    const snapshot = this.controller.snapshot;
    const step = SIMULATION_STEPS[snapshot.stepIndex];
    const travel = step ? hopAt(step, snapshot.progress) : null;

    const packet = this.staticPacket().nativeElement;
    if (travel) {
      const start = borderPoint(travel.hop.from, travel.hop.to);
      const end = borderPoint(travel.hop.to, travel.hop.from);
      packet.style.left = `${start.x + (end.x - start.x) * travel.local}%`;
      packet.style.top = `${start.y + (end.y - start.y) * travel.local}%`;
      packet.style.opacity = '1';
    } else {
      packet.style.opacity = '0';
    }

    this.scene?.render({ snapshot, selected: this.selected(), hovered: this.hovered(), time: time / 1000 });
  }

  private destroy(): void {
    this.destroyed = true;
    if (this.frameId !== 0) {
      this.view?.cancelAnimationFrame(this.frameId);
      this.frameId = 0;
    }
    this.teardownScene?.();
    this.teardownScene = null;
    this.scene = null;
    this.canvas = null;
    for (const cleanup of this.cleanups.splice(0)) {
      cleanup();
    }
  }

  /** Reads the theme tokens so the scene always matches the design system. */
  private readPalette(view: Window): ArchitecturePalette {
    const styles = view.getComputedStyle(this.document.documentElement);
    const token = (name: string, fallback: string): string => styles.getPropertyValue(name).trim() || fallback;
    return {
      accent: token('--color-accent', FALLBACK_PALETTE.accent),
      body: token('--color-surface-2', FALLBACK_PALETTE.body),
      edge: token('--color-line-strong', FALLBACK_PALETTE.edge),
      ink: token('--color-ink', FALLBACK_PALETTE.ink),
      inkMuted: token('--color-ink-muted', FALLBACK_PALETTE.inkMuted),
    };
  }
}
