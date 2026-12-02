import {
  ARCHITECTURE_CONNECTIONS,
  ArchitectureSimulation,
  connectionKey,
  SIMULATION_STEPS,
  STEP_DURATION_MS,
} from './architecture-simulation';

const LAST_STEP = SIMULATION_STEPS.length - 1;

/** Advances a running simulation by whole steps (one tick per step). */
function advanceSteps(simulation: ArchitectureSimulation, steps: number): void {
  for (let i = 0; i < steps; i++) {
    simulation.tick(STEP_DURATION_MS);
  }
}

describe('ArchitectureSimulation', () => {
  it('runs through every step once and stops in a static completed state (no loop)', () => {
    const simulation = new ArchitectureSimulation();
    expect(simulation.snapshot).toMatchObject({ status: 'idle', stepIndex: -1, phase: 'idle' });

    simulation.start();
    expect(simulation.snapshot).toMatchObject({
      status: 'running',
      stepIndex: 0,
      phase: 'submitting',
    });

    advanceSteps(simulation, LAST_STEP);
    expect(simulation.snapshot).toMatchObject({ status: 'running', stepIndex: LAST_STEP });

    simulation.tick(STEP_DURATION_MS);
    expect(simulation.snapshot).toMatchObject({ status: 'completed', phase: 'completed' });
    expect(simulation.isAnimating).toBe(false);

    advanceSteps(simulation, 3);
    expect(simulation.snapshot).toMatchObject({ status: 'completed', stepIndex: LAST_STEP });
  });

  it('ignores start while a run is in progress, so repeated clicks never overlap runs', () => {
    const simulation = new ArchitectureSimulation();
    simulation.start();
    advanceSteps(simulation, 2);

    simulation.start();
    expect(simulation.snapshot).toMatchObject({ status: 'running', stepIndex: 2 });

    simulation.pause();
    simulation.start();
    expect(simulation.snapshot).toMatchObject({ status: 'paused', stepIndex: 2 });
  });

  it('pauses without advancing and resumes from the same step', () => {
    const simulation = new ArchitectureSimulation();
    simulation.start();
    advanceSteps(simulation, 3);

    simulation.pause();
    advanceSteps(simulation, 2);
    expect(simulation.snapshot).toMatchObject({ status: 'paused', stepIndex: 3 });

    simulation.resume();
    simulation.tick(STEP_DURATION_MS);
    expect(simulation.snapshot).toMatchObject({ status: 'running', stepIndex: 4 });
  });

  it('reset during a run clears the previous state and allows a fresh run', () => {
    const simulation = new ArchitectureSimulation();
    simulation.start();
    advanceSteps(simulation, 4);

    simulation.reset();
    expect(simulation.snapshot).toMatchObject({
      status: 'idle',
      stepIndex: -1,
      phase: 'idle',
      progress: 0,
    });
    advanceSteps(simulation, 2);
    expect(simulation.snapshot.stepIndex).toBe(-1);

    simulation.start();
    expect(simulation.snapshot).toMatchObject({ status: 'running', stepIndex: 0, progress: 0 });
  });

  it('steps manually without continuous movement, and ignores manual steps while running', () => {
    const simulation = new ArchitectureSimulation();
    simulation.next();
    expect(simulation.snapshot).toMatchObject({ status: 'paused', stepIndex: 0, progress: 1 });

    simulation.tick(STEP_DURATION_MS);
    expect(simulation.snapshot.stepIndex).toBe(0);

    for (let i = 0; i < LAST_STEP; i++) {
      simulation.next();
    }
    expect(simulation.snapshot).toMatchObject({ status: 'completed', stepIndex: LAST_STEP });

    const running = new ArchitectureSimulation();
    running.start();
    running.next();
    expect(running.snapshot).toMatchObject({ status: 'running', stepIndex: 0 });
  });

  it('notifies listeners when the step or status changes, not on every frame', () => {
    const simulation = new ArchitectureSimulation();
    const listener = vi.fn();
    const unsubscribe = simulation.subscribe(listener);

    simulation.start();
    expect(listener).toHaveBeenCalledTimes(1);

    simulation.tick(STEP_DURATION_MS / 4);
    simulation.tick(STEP_DURATION_MS / 4);
    expect(listener).toHaveBeenCalledTimes(1);

    simulation.tick(STEP_DURATION_MS / 2);
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    simulation.tick(STEP_DURATION_MS);
    expect(listener).toHaveBeenCalledTimes(2);
  });
});

describe('SIMULATION_STEPS', () => {
  it('only travels along the drawn connections: the interface never reaches the database or the queue', () => {
    const allowed = new Set(ARCHITECTURE_CONNECTIONS.map(([a, b]) => connectionKey(a, b)));
    for (const { hops } of SIMULATION_STEPS) {
      for (const hop of hops) {
        expect(allowed.has(connectionKey(hop.from, hop.to)), `${hop.from} → ${hop.to}`).toBe(true);
      }
    }
  });

  it('accepts the request (202) before processing, and reports it ready only after a new query', () => {
    const phases = SIMULATION_STEPS.map((step) => step.phase);
    const accepted = phases.indexOf('accepted');
    const checking = phases.indexOf('checking');

    expect(accepted).toBeGreaterThanOrEqual(0);
    expect(accepted).toBeLessThan(phases.indexOf('processing'));
    expect(checking).toBeGreaterThan(phases.indexOf('ready'));
    expect(SIMULATION_STEPS[checking].hops[0]).toEqual({ from: 'angular', to: 'api' });
    expect(phases.at(-1)).toBe('completed');
  });
});
