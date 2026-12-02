import {
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  Quaternion,
  Raycaster,
  Scene,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import {
  activeNodes,
  ARCHITECTURE_CONNECTIONS,
  ArchitectureNodeId,
  connectionKey,
  hopAt,
  SIMULATION_STEPS,
  SimulationSnapshot,
} from './architecture-simulation';

/**
 * Three.js adapter of the architecture demo. It only draws what the controller says: no timers and
 * no state of its own beyond hover/selection looks. The component renders it on demand.
 * Loaded through a dynamic import, so `three` stays out of the initial bundle.
 */

export interface ArchitecturePalette {
  /** Active elements (the only place the accent is used). */
  accent: string;
  /** Faces of the components. */
  body: string;
  /** Idle outlines and connections. */
  edge: string;
  /** Outline of the selected component. */
  ink: string;
  /** Hover outline and idle details. */
  inkMuted: string;
}

export interface ArchitectureRenderState {
  snapshot: SimulationSnapshot;
  selected: ArchitectureNodeId | null;
  hovered: ArchitectureNodeId | null;
  /** Seconds; only used for the worker gear while a run is animating. */
  time: number;
}

/** Label anchors in % of the canvas box (the camera is fixed, so they only change on resize). */
export type LabelPositions = Record<ArchitectureNodeId, { x: number; y: number }>;

export interface ArchitectureScene {
  render(state: ArchitectureRenderState): void;
  resize(width: number, height: number): LabelPositions;
  /** Component under the pointer (coordinates relative to the canvas, in CSS px). */
  pick(x: number, y: number, width: number, height: number): ArchitectureNodeId | null;
  dispose(): void;
}

export interface ArchitectureSceneOptions {
  /** Upper bound for the internal resolution (devicePixelRatio). */
  maxPixelRatio?: number;
}

/** Default cap of the internal resolution; high-DPR screens are rendered at most at 2x. */
export const MAX_PIXEL_RATIO = 2;

const FOV = 30;
/** World area that must stay visible whatever the aspect ratio (components + HTML labels). */
const FIT_WIDTH = 9.6;
const FIT_HEIGHT = 5.6;
const TARGET = new Vector3(0, -0.15, 0);
/** Fixed, slightly elevated point of view: depth is visible, nothing rotates. */
const VIEW_DIRECTION = new Vector3(0.12, 0.22, 1).normalize();

/** Two levels: request path on top, background processing below. */
const LAYOUT: Record<ArchitectureNodeId, Vector3> = {
  angular: new Vector3(-3.1, 1, 0),
  api: new Vector3(0, 1, 0),
  database: new Vector3(3.1, 1, 0),
  queue: new Vector3(0, -1.35, 0),
  worker: new Vector3(3.1, -1.35, 0),
};

/** HTML labels sit above the top row and below the bottom row, never over a connection. */
const LABEL_ANCHORS: Record<ArchitectureNodeId, Vector3> = {
  angular: new Vector3(-3.1, 1.95, 0),
  api: new Vector3(0, 1.95, 0),
  database: new Vector3(3.1, 1.95, 0),
  queue: new Vector3(0, -2.3, 0),
  worker: new Vector3(3.1, -2.3, 0),
};

interface NodeVisual {
  id: ArchitectureNodeId;
  group: Group;
  bodies: Mesh[];
  outlines: LineSegments[];
}

export function createArchitectureScene(
  canvas: HTMLCanvasElement,
  palette: ArchitecturePalette,
  { maxPixelRatio = MAX_PIXEL_RATIO }: ArchitectureSceneOptions = {},
): ArchitectureScene | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return null; // No WebGL: the component keeps the HTML diagram.
  }
  renderer.setClearColor(0x000000, 0);

  // Everything created here is owned (and disposed) by this scene.
  const geometries: BufferGeometry[] = [];
  const materials: Material[] = [];
  const own = <T extends BufferGeometry | Material>(item: T): T => {
    if (item instanceof BufferGeometry) {
      geometries.push(item);
    } else {
      materials.push(item);
    }
    return item;
  };

  const colors = {
    accent: new Color(palette.accent),
    body: new Color(palette.body),
    edge: new Color(palette.edge),
    ink: new Color(palette.ink),
    inkMuted: new Color(palette.inkMuted),
  };

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 16 / 9, 0.1, 100);
  scene.add(new AmbientLight(0xffffff, 1.1));
  const sun = new DirectionalLight(0xffffff, 1.4);
  sun.position.set(4, 6, 8);
  scene.add(sun);

  // --- Components -------------------------------------------------------------------------------
  const nodes = new Map<ArchitectureNodeId, NodeVisual>();
  const pickables: Object3D[] = [];

  const createNode = (id: ArchitectureNodeId): NodeVisual => {
    const visual: NodeVisual = { id, group: new Group(), bodies: [], outlines: [] };
    visual.group.position.copy(LAYOUT[id]);
    scene.add(visual.group);
    nodes.set(id, visual);
    return visual;
  };

  const addPart = (visual: NodeVisual, geometry: BufferGeometry, position: Vector3, edgeAngle = 1): void => {
    own(geometry);
    const body = new Mesh(
      geometry,
      own(
        new MeshStandardMaterial({
          color: colors.body,
          roughness: 0.8,
          metalness: 0.05,
          emissive: colors.accent,
          emissiveIntensity: 0,
        }),
      ),
    );
    body.position.copy(position);
    body.userData['nodeId'] = visual.id;
    const outline = new LineSegments(own(new EdgesGeometry(geometry, edgeAngle)), own(new LineBasicMaterial()));
    outline.position.copy(position);
    visual.group.add(body, outline);
    visual.bodies.push(body);
    visual.outlines.push(outline);
    pickables.push(body);
  };

  // Angular: a small app window (body + title bar).
  const angular = createNode('angular');
  addPart(angular, new BoxGeometry(1.6, 1.0, 0.16), new Vector3(0, -0.06, 0));
  addPart(angular, new BoxGeometry(1.6, 0.18, 0.2), new Vector3(0, 0.52, 0));

  // API Spring Boot: a service block.
  addPart(createNode('api'), new BoxGeometry(1.4, 0.95, 0.9), new Vector3());

  // PostgreSQL: a simple cylinder (only the rims are outlined).
  addPart(createNode('database'), new CylinderGeometry(0.58, 0.58, 1.05, 40), new Vector3(), 30);

  // RabbitMQ: a queue block with a few items on top.
  const queue = createNode('queue');
  addPart(queue, new BoxGeometry(1.8, 0.5, 0.7), new Vector3());
  const queueItemGeometry = own(new BoxGeometry(0.32, 0.32, 0.32));
  const queueItems = [-0.55, 0, 0.55].map((x) => {
    const material = own(new MeshStandardMaterial({ color: colors.edge, roughness: 0.6 }));
    const item = new Mesh(queueItemGeometry, material);
    item.position.set(x, 0.45, 0);
    item.userData['nodeId'] = 'queue';
    queue.group.add(item);
    pickables.push(item);
    return { item, material };
  });

  // Worker: a processing block with a gear that only turns while processing.
  const worker = createNode('worker');
  addPart(worker, new BoxGeometry(1.35, 0.95, 0.9), new Vector3());
  const gearMaterial = own(new MeshBasicMaterial({ color: colors.inkMuted }));
  const gear = new Mesh(own(new TorusGeometry(0.22, 0.07, 8, 6)), gearMaterial);
  gear.position.set(0, 0, 0.48);
  worker.group.add(gear);

  // --- Connections (thin tubes: WebGL lines are always 1px) --------------------------------------
  const connections = new Map<string, MeshBasicMaterial>();
  const up = new Vector3(0, 1, 0);
  for (const [a, b] of ARCHITECTURE_CONNECTIONS) {
    const start = LAYOUT[a];
    const end = LAYOUT[b];
    const material = own(new MeshBasicMaterial({ color: colors.edge }));
    const tube = new Mesh(own(new CylinderGeometry(0.035, 0.035, start.distanceTo(end), 8)), material);
    tube.position.copy(start).add(end).multiplyScalar(0.5);
    tube.position.z = -0.1;
    tube.quaternion.copy(new Quaternion().setFromUnitVectors(up, end.clone().sub(start).normalize()));
    scene.add(tube);
    connections.set(connectionKey(a, b), material);
  }

  // --- Message travelling on the active connection ----------------------------------------------
  const packet = new Mesh(own(new SphereGeometry(0.14, 20, 20)), own(new MeshBasicMaterial({ color: colors.accent })));
  packet.position.z = 0.6; // In front of the tubes and of the component faces.
  packet.visible = false;
  scene.add(packet);

  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const projected = new Vector3();

  const applyNodeLook = (visual: NodeVisual, active: boolean, selected: boolean, hovered: boolean): void => {
    const outline = selected ? colors.ink : active ? colors.accent : hovered ? colors.inkMuted : colors.edge;
    for (const line of visual.outlines) {
      (line.material as LineBasicMaterial).color.copy(outline);
    }
    for (const body of visual.bodies) {
      // Amber is reserved for the active step (a warm tint, no glow); selection and hover use outlines.
      (body.material as MeshStandardMaterial).emissiveIntensity = active ? 0.09 : 0;
    }
  };

  return {
    render({ snapshot, selected, hovered, time }: ArchitectureRenderState): void {
      const step = snapshot.stepIndex >= 0 ? SIMULATION_STEPS[snapshot.stepIndex] : undefined;
      const active = activeNodes(step);
      for (const visual of nodes.values()) {
        applyNodeLook(visual, active.has(visual.id), selected === visual.id, hovered === visual.id);
      }

      // Only the connection currently travelled is highlighted.
      const travel = step ? hopAt(step, snapshot.progress) : null;
      const activeKey = travel ? connectionKey(travel.hop.from, travel.hop.to) : null;
      for (const [key, material] of connections) {
        material.color.copy(key === activeKey ? colors.accent : colors.edge);
      }

      if (travel) {
        const from = LAYOUT[travel.hop.from];
        const to = LAYOUT[travel.hop.to];
        packet.position.x = from.x + (to.x - from.x) * travel.local;
        packet.position.y = from.y + (to.y - from.y) * travel.local;
        packet.visible = true;
      } else {
        packet.visible = false;
      }

      // The demo task waits in the queue from "queued" until the worker consumes it.
      const taskQueued = snapshot.stepIndex >= 2 && snapshot.stepIndex <= 3;
      queueItems.forEach(({ item, material }, index) => {
        material.color.copy(index === 0 && taskQueued ? colors.accent : colors.edge);
        item.visible = !(index === 0 && snapshot.stepIndex >= 4);
      });

      const processing = snapshot.stepIndex >= 4 && snapshot.stepIndex <= 6;
      gearMaterial.color.copy(processing ? colors.accent : colors.inkMuted);
      if (processing && snapshot.status === 'running') {
        gear.rotation.z = -time * 2.4;
      }

      renderer.render(scene, camera);
    },

    resize(width: number, height: number): LabelPositions {
      if (width > 0 && height > 0) {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        // Distance that keeps the whole diagram in view, without deforming it.
        const tan = Math.tan((FOV * Math.PI) / 360);
        const distance = Math.max(FIT_HEIGHT / 2 / tan, FIT_WIDTH / 2 / (tan * camera.aspect));
        camera.position.copy(TARGET).addScaledVector(VIEW_DIRECTION, distance);
        camera.lookAt(TARGET);
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
      }
      const positions = {} as LabelPositions;
      for (const id of Object.keys(LABEL_ANCHORS) as ArchitectureNodeId[]) {
        projected.copy(LABEL_ANCHORS[id]).project(camera);
        positions[id] = { x: ((projected.x + 1) / 2) * 100, y: ((1 - projected.y) / 2) * 100 };
      }
      return positions;
    },

    pick(x: number, y: number, width: number, height: number): ArchitectureNodeId | null {
      if (width <= 0 || height <= 0) {
        return null;
      }
      pointer.set((x / width) * 2 - 1, -(y / height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const id = raycaster.intersectObjects(pickables, false)[0]?.object.userData['nodeId'];
      return typeof id === 'string' && id in LAYOUT ? (id as ArchitectureNodeId) : null;
    },

    dispose(): void {
      for (const geometry of geometries) {
        geometry.dispose();
      }
      for (const material of materials) {
        material.dispose();
      }
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
