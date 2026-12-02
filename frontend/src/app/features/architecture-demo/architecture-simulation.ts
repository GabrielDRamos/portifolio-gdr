/**
 * Deterministic controller for the architecture demo ("Como uma solicitação vira um relatório").
 * Pure TypeScript: no Angular, no Three.js, no timers of its own. The UI calls `tick(dt)` from its
 * animation loop and listens to `subscribe()`, which fires only when the visible state changes
 * (never per frame). Everything is a local simulation: no network request is ever made.
 */

export type ArchitectureNodeId = 'angular' | 'api' | 'database' | 'queue' | 'worker';

export type SimulationPhase =
  | 'idle'
  | 'submitting'
  | 'persisting'
  | 'queued'
  | 'accepted'
  | 'processing'
  | 'ready'
  | 'checking'
  | 'completed';

export interface SimulationHop {
  from: ArchitectureNodeId;
  to: ArchitectureNodeId;
}

export interface SimulationStep {
  phase: Exclude<SimulationPhase, 'idle'>;
  /** Plain-language explanation (understandable without knowing HTTP). */
  message: string;
  /** Small technical detail shown in mono (HTTP status, task state). */
  detail: string;
  /** Messages travelling during this step, in order. */
  hops: SimulationHop[];
}

export interface ArchitectureNode {
  id: ArchitectureNodeId;
  label: string;
  role: string;
  note?: string;
}

/**
 * Relations drawn between the components (the diagram shows relations, not every message at once).
 * Angular only talks to the API: it never reaches PostgreSQL or RabbitMQ directly.
 */
export const ARCHITECTURE_CONNECTIONS: readonly (readonly [ArchitectureNodeId, ArchitectureNodeId])[] = [
  ['angular', 'api'],
  ['api', 'database'],
  ['api', 'queue'],
  ['queue', 'worker'],
  ['worker', 'database'],
];

/** Direction-independent key of a connection. */
export function connectionKey(a: ArchitectureNodeId, b: ArchitectureNodeId): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

/** Fictitious id used through the whole run. No personal or real data. */
export const DEMO_REQUEST_ID = 'DEMO-001';

export const ARCHITECTURE_NODES: readonly ArchitectureNode[] = [
  { id: 'angular', label: 'Angular', role: 'Interface que solicita o relatório e consulta o andamento.' },
  {
    id: 'api',
    label: 'API Spring Boot',
    role: 'Recebe a solicitação, registra a tarefa e disponibiliza seu status.',
  },
  { id: 'database', label: 'PostgreSQL', role: 'Guarda os dados e o estado da solicitação.' },
  { id: 'queue', label: 'RabbitMQ', role: 'Encaminha a tarefa para processamento.' },
  {
    id: 'worker',
    label: 'Worker',
    role: 'Consome a tarefa, processa o relatório e atualiza seu estado.',
    note: 'Aqui é um papel de execução da demonstração; nem toda aplicação precisa de outro serviço.',
  },
];

/**
 * The script. Semantics kept on purpose: 202 Accepted comes before the work is done, the worker
 * never answers the original HTTP request, and "ready" is only learned through a new query.
 */
export const SIMULATION_STEPS: readonly SimulationStep[] = [
  {
    phase: 'submitting',
    message: 'A interface solicita um relatório.',
    detail: `POST /relatorios · ${DEMO_REQUEST_ID}`,
    hops: [{ from: 'angular', to: 'api' }],
  },
  {
    phase: 'persisting',
    message: 'A solicitação fica registrada para acompanhamento.',
    detail: `${DEMO_REQUEST_ID} · status PENDING`,
    hops: [{ from: 'api', to: 'database' }],
  },
  {
    phase: 'queued',
    message: 'A fila recebe a tarefa de processamento.',
    detail: `tarefa ${DEMO_REQUEST_ID} publicada`,
    hops: [{ from: 'api', to: 'queue' }],
  },
  {
    phase: 'accepted',
    message: 'Solicitação aceita. O relatório ainda está sendo preparado.',
    detail: '202 Accepted',
    hops: [{ from: 'api', to: 'angular' }],
  },
  {
    phase: 'processing',
    message: 'O processamento é iniciado em segundo plano.',
    detail: `worker consome ${DEMO_REQUEST_ID}`,
    hops: [{ from: 'queue', to: 'worker' }],
  },
  {
    phase: 'processing',
    message: 'Os dados são organizados para gerar o relatório.',
    detail: 'worker consulta os dados',
    hops: [{ from: 'worker', to: 'database' }],
  },
  {
    phase: 'ready',
    message: 'O resultado está pronto para consulta.',
    detail: `${DEMO_REQUEST_ID} · status READY`,
    hops: [{ from: 'worker', to: 'database' }],
  },
  {
    phase: 'checking',
    message: 'A interface verifica o andamento da solicitação.',
    detail: `GET /relatorios/${DEMO_REQUEST_ID}`,
    hops: [
      { from: 'angular', to: 'api' },
      { from: 'api', to: 'database' },
    ],
  },
  {
    phase: 'completed',
    message: 'Relatório pronto — demonstração concluída.',
    detail: '200 OK · status READY',
    hops: [{ from: 'api', to: 'angular' }],
  },
];

/** Default duration of one step while auto-playing (whole run ≈ 10 s). */
export const STEP_DURATION_MS = 1150;

export type RunStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface SimulationSnapshot {
  status: RunStatus;
  /** -1 while idle, otherwise index into SIMULATION_STEPS. */
  stepIndex: number;
  phase: SimulationPhase;
  /** 0..1 progress of the current step (for the renderer; not part of change notifications). */
  progress: number;
}

type Listener = (snapshot: SimulationSnapshot) => void;

export class ArchitectureSimulation {
  private status: RunStatus = 'idle';
  private stepIndex = -1;
  private progress = 0;
  private readonly listeners = new Set<Listener>();

  constructor(
    private readonly steps: readonly SimulationStep[] = SIMULATION_STEPS,
    private readonly stepDurationMs: number = STEP_DURATION_MS,
  ) {}

  get snapshot(): SimulationSnapshot {
    return {
      status: this.status,
      stepIndex: this.stepIndex,
      phase: this.stepIndex < 0 ? 'idle' : this.steps[this.stepIndex].phase,
      progress: this.progress,
    };
  }

  get stepCount(): number {
    return this.steps.length;
  }

  /** True while time should advance (the UI keeps its loop alive only then). */
  get isAnimating(): boolean {
    return this.status === 'running';
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Starts a run from the first step. Ignored while a run is in progress (running or paused). */
  start(): void {
    if (this.status === 'running' || this.status === 'paused') {
      return;
    }
    this.stepIndex = 0;
    this.progress = 0;
    this.status = 'running';
    this.emit();
  }

  pause(): void {
    if (this.status !== 'running') {
      return;
    }
    this.status = 'paused';
    this.emit();
  }

  resume(): void {
    if (this.status !== 'paused') {
      return;
    }
    this.status = 'running';
    this.emit();
  }

  /** Cancels the run and returns to the initial state. */
  reset(): void {
    this.status = 'idle';
    this.stepIndex = -1;
    this.progress = 0;
    this.emit();
  }

  /**
   * Manual stepping (reduced motion, or while paused): jumps to the next step already completed,
   * without continuous movement. From idle/completed it starts a new manual run.
   */
  next(): void {
    if (this.status === 'running') {
      return;
    }
    if (this.status === 'idle' || this.status === 'completed') {
      this.stepIndex = 0;
    } else if (this.stepIndex < this.steps.length - 1) {
      this.stepIndex += 1;
    }
    this.progress = 1;
    this.status = this.stepIndex === this.steps.length - 1 ? 'completed' : 'paused';
    this.emit();
  }

  /** Advances time. Emits only when the step or status changes. */
  tick(deltaMs: number): void {
    if (this.status !== 'running' || deltaMs <= 0) {
      return;
    }
    this.progress += deltaMs / this.stepDurationMs;
    if (this.progress < 1) {
      return;
    }
    if (this.stepIndex >= this.steps.length - 1) {
      this.progress = 1;
      this.status = 'completed'; // Ends in a static state: no automatic loop.
    } else {
      this.stepIndex += 1;
      this.progress = 0;
    }
    this.emit();
  }

  private emit(): void {
    const snapshot = this.snapshot;
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }
}

/** Nodes involved in a step (for highlighting a few elements at a time). */
export function activeNodes(step: SimulationStep | undefined): Set<ArchitectureNodeId> {
  const nodes = new Set<ArchitectureNodeId>();
  for (const hop of step?.hops ?? []) {
    nodes.add(hop.from);
    nodes.add(hop.to);
  }
  return nodes;
}

/** Which hop of a multi-hop step is travelling at `progress`, and its local 0..1 progress. */
export function hopAt(step: SimulationStep, progress: number): { hop: SimulationHop; local: number } {
  const count = step.hops.length;
  const scaled = Math.min(Math.max(progress, 0), 1) * count;
  const index = Math.min(Math.floor(scaled), count - 1);
  return { hop: step.hops[index], local: scaled - index };
}
