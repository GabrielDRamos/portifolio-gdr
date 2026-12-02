import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  Fog,
  Group,
  LineBasicMaterial,
  LineSegments,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  SRGBColorSpace,
  Sprite,
  SpriteMaterial,
  Texture,
  Vector3,
  WebGLRenderer,
} from 'three';

/**
 * Three.js scene for the hero "stack network": a slowly rotating sphere of connected nodes where
 * a few highlighted hubs are the core technologies and light pulses travel between them like requests.
 * Kept in its own module so `three` is only pulled in through a dynamic import (lazy chunk).
 */

export interface StackNetworkPalette {
  accent: string;
  node: string;
  line: string;
  label: string;
  canvas: string;
}

export interface StackNetworkOptions {
  /** Main technologies: large, bright hubs. */
  primary: readonly string[];
  /** Less-used technologies: smaller, dimmer hubs. */
  secondary: readonly string[];
  palette: StackNetworkPalette;
  /** Fewer nodes and pulses for small screens. */
  dense: boolean;
}

/** Box (in canvas pixels) the sphere must fit inside. */
export interface StackNetworkFocus {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface StackNetworkScene {
  render(timeMs: number): void;
  /** Without a focus box the sphere becomes a centered background (labels hidden). */
  resize(width: number, height: number, focus: StackNetworkFocus | null): void;
  /** Pointer position normalized to [-1, 1] on both axes. */
  setPointer(x: number, y: number): void;
  dispose(): void;
}

interface Hub {
  node: number;
  name: string;
  primary: boolean;
}

/** Visual weight of each hub tier. */
const HUB_STYLE = {
  primary: { radius: 1, scale: 0.22, opacity: 0.8, labelHeight: 0.09 },
  secondary: { radius: 0.94, scale: 0.11, opacity: 0.5, labelHeight: 0.058 },
} as const;

interface Pulse {
  from: number;
  to: number;
  progress: number;
  speed: number;
  hops: number;
}

const CAMERA_Z = 4;
const FOV = 40;
const NEIGHBORS = 3;
const MAX_HOPS = 7;
/** Sphere radius relative to the focus box: leaves room for perspective growth and hub labels. */
const FIT_RATIO = 0.78;

/** Small deterministic PRNG so the layout is identical on every visit. */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function radialTexture(stops: readonly [number, number][]): Texture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    for (const [offset, alpha] of stops) {
      gradient.addColorStop(offset, `rgba(255, 255, 255, ${alpha})`);
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  return new CanvasTexture(canvas);
}

function labelTexture(text: string, color: string): { texture: Texture; aspect: number } {
  const font = '500 44px "JetBrains Mono", ui-monospace, monospace';
  const height = 72;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  let width = 256;
  if (ctx) {
    ctx.font = font;
    width = Math.ceil(ctx.measureText(text).width) + 24;
  }
  canvas.width = width;
  canvas.height = height;
  if (ctx) {
    // Resizing the canvas resets the context state.
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, width / 2, height / 2);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return { texture, aspect: width / height };
}

export function createStackNetworkScene(
  canvas: HTMLCanvasElement,
  options: StackNetworkOptions,
): StackNetworkScene | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return null; // No WebGL: the hero simply keeps its static background.
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);

  const { palette, primary, secondary } = options;
  const random = seededRandom(2017);
  const scene = new Scene();
  const fog = new Fog(new Color(palette.canvas), 3, 6);
  scene.fog = fog;
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 20);
  camera.position.z = CAMERA_Z;

  const group = new Group();
  scene.add(group);

  // --- Nodes: a Fibonacci sphere with jittered depth; hubs sit on the surface. ---
  const count = options.dense ? 72 : 46;
  // Hubs take evenly spaced slots of the sphere; primaries are spread out and secondaries fill the gaps.
  const total = Math.min(primary.length + secondary.length, count);
  const primarySlots = new Set(primary.map((_, i) => Math.floor((i * total) / primary.length)));
  const hubs: Hub[] = [];
  let nextPrimary = 0;
  let nextSecondary = 0;
  for (let k = 0; k < total; k++) {
    const node = Math.round(((k + 0.5) / total) * (count - 1));
    const takePrimary =
      nextPrimary < primary.length && (primarySlots.has(k) || nextSecondary >= secondary.length);
    if (takePrimary) {
      hubs.push({ node, name: primary[nextPrimary++], primary: true });
    } else {
      hubs.push({ node, name: secondary[nextSecondary++], primary: false });
    }
  }
  const hubByNode = new Map(hubs.map((hub, index) => [hub.node, index]));
  const golden = Math.PI * (3 - Math.sqrt(5));
  const nodes: Vector3[] = [];
  for (let i = 0; i < count; i++) {
    const y = 1 - ((i + 0.5) / count) * 2;
    const ring = Math.sqrt(1 - y * y);
    const theta = golden * i;
    const hubIndex = hubByNode.get(i);
    const radius =
      hubIndex === undefined
        ? 0.7 + random() * 0.32
        : HUB_STYLE[hubs[hubIndex].primary ? 'primary' : 'secondary'].radius;
    nodes.push(new Vector3(Math.cos(theta) * ring, y, Math.sin(theta) * ring).multiplyScalar(radius));
  }

  // --- Edges: each node links to its nearest neighbors (hubs get one extra link). ---
  const adjacency: number[][] = nodes.map(() => []);
  const edgeKeys = new Set<string>();
  const edges: [number, number][] = [];
  nodes.forEach((node, i) => {
    const nearest = nodes
      .map((other, j) => ({ j, d: node.distanceToSquared(other) }))
      .filter(({ j }) => j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, hubByNode.has(i) ? NEIGHBORS + 1 : NEIGHBORS);
    for (const { j } of nearest) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!edgeKeys.has(key)) {
        edgeKeys.add(key);
        edges.push([i, j]);
        adjacency[i].push(j);
        adjacency[j].push(i);
      }
    }
  });

  const edgePositions = new Float32Array(edges.length * 6);
  edges.forEach(([a, b], k) => {
    nodes[a].toArray(edgePositions, k * 6);
    nodes[b].toArray(edgePositions, k * 6 + 3);
  });
  const edgeGeometry = new BufferGeometry();
  edgeGeometry.setAttribute('position', new BufferAttribute(edgePositions, 3));
  const edgeMaterial = new LineBasicMaterial({ color: palette.line, transparent: true, opacity: 0.75 });
  group.add(new LineSegments(edgeGeometry, edgeMaterial));

  const dotTexture = radialTexture([
    [0, 1],
    [0.4, 1],
    [0.55, 0.35],
    [1, 0],
  ]);
  const glowTexture = radialTexture([
    [0, 1],
    [0.16, 0.95],
    [0.34, 0.3],
    [1, 0],
  ]);

  const plainNodes = nodes.filter((_, i) => !hubByNode.has(i));
  const nodePositions = new Float32Array(plainNodes.length * 3);
  plainNodes.forEach((node, k) => node.toArray(nodePositions, k * 3));
  const nodeGeometry = new BufferGeometry();
  nodeGeometry.setAttribute('position', new BufferAttribute(nodePositions, 3));
  const nodeMaterial = new PointsMaterial({
    color: palette.node,
    size: 0.05,
    map: dotTexture,
    transparent: true,
    depthWrite: false,
  });
  group.add(new Points(nodeGeometry, nodeMaterial));

  // --- Hubs (technologies): glowing sprites with a label above each one; secondaries are smaller. ---
  const hubMaterials: SpriteMaterial[] = [];
  const hubSprites: Sprite[] = [];
  const labelSprites: Sprite[] = [];
  const labelTextures: Texture[] = [];
  for (const hub of hubs) {
    const style = HUB_STYLE[hub.primary ? 'primary' : 'secondary'];
    const material = new SpriteMaterial({
      map: glowTexture,
      color: palette.accent,
      transparent: true,
      opacity: style.opacity,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const sprite = new Sprite(material);
    sprite.position.copy(nodes[hub.node]);
    sprite.scale.setScalar(style.scale);
    group.add(sprite);
    hubMaterials.push(material);
    hubSprites.push(sprite);

    const { texture, aspect } = labelTexture(hub.name, hub.primary ? palette.label : palette.node);
    labelTextures.push(texture);
    const label = new Sprite(new SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
    label.position.copy(nodes[hub.node]);
    label.center.set(0.5, hub.primary ? -0.55 : -0.35); // Anchor below the texture so the text floats above the hub.
    label.scale.set(style.labelHeight * aspect, style.labelHeight, 1);
    label.renderOrder = 2;
    group.add(label);
    labelSprites.push(label);
  }
  const hubFlash = hubs.map(() => 0);

  // --- Pulses: light travelling along edges, starting at a main hub and hopping between nodes. ---
  const pulseCount = options.dense ? 14 : 8;
  const pulses: Pulse[] = [];
  const primaryNodes = hubs.filter((hub) => hub.primary).map((hub) => hub.node);
  const spawnNodes = primaryNodes.length > 0 ? primaryNodes : [0];
  const spawn = (pulse: Pulse): void => {
    pulse.from = spawnNodes[Math.floor(random() * spawnNodes.length)];
    const neighbors = adjacency[pulse.from];
    pulse.to = neighbors[Math.floor(random() * neighbors.length)];
    pulse.progress = 0;
    pulse.speed = 0.55 + random() * 0.5;
    pulse.hops = 0;
  };
  for (let i = 0; i < pulseCount; i++) {
    const pulse: Pulse = { from: 0, to: 0, progress: 0, speed: 0, hops: 0 };
    spawn(pulse);
    pulse.progress = random(); // Desynchronize the first frame.
    pulses.push(pulse);
  }

  const pulsePositions = new Float32Array(pulseCount * 3);
  const pulseGeometry = new BufferGeometry();
  pulseGeometry.setAttribute('position', new BufferAttribute(pulsePositions, 3));
  const pulseMaterial = new PointsMaterial({
    color: palette.accent,
    size: 0.12,
    map: glowTexture,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  group.add(new Points(pulseGeometry, pulseMaterial));

  // Short accent trail behind each pulse, highlighting the edge being travelled.
  const trailPositions = new Float32Array(pulseCount * 6);
  const trailGeometry = new BufferGeometry();
  trailGeometry.setAttribute('position', new BufferAttribute(trailPositions, 3));
  const trailMaterial = new LineBasicMaterial({
    color: palette.accent,
    transparent: true,
    opacity: 0.55,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  group.add(new LineSegments(trailGeometry, trailMaterial));

  // --- Motion state ---
  const pointer = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0 };
  let spin = 0.6;
  let lastTime: number | null = null;
  const head = new Vector3();
  const tail = new Vector3();

  const step = (dt: number): void => {
    spin += dt * 0.08;
    const ease = 1 - Math.exp(-dt * 2.5);
    tilt.x += (pointer.y * 0.22 - tilt.x) * ease;
    tilt.y += (pointer.x * 0.4 - tilt.y) * ease;
    group.rotation.set(0.22 + tilt.x, spin + tilt.y, 0);

    pulses.forEach((pulse, i) => {
      const length = nodes[pulse.from].distanceTo(nodes[pulse.to]) || 1;
      pulse.progress += (dt * pulse.speed) / length;
      if (pulse.progress >= 1) {
        const hubIndex = hubByNode.get(pulse.to);
        if (hubIndex !== undefined) {
          hubFlash[hubIndex] = 1;
        }
        pulse.hops += 1;
        if (pulse.hops >= MAX_HOPS) {
          spawn(pulse);
        } else {
          const forward = adjacency[pulse.to].filter((n) => n !== pulse.from);
          const choices = forward.length > 0 ? forward : adjacency[pulse.to];
          pulse.from = pulse.to;
          pulse.to = choices[Math.floor(random() * choices.length)];
          pulse.progress = 0;
        }
      }
      head.lerpVectors(nodes[pulse.from], nodes[pulse.to], pulse.progress);
      tail.lerpVectors(nodes[pulse.from], nodes[pulse.to], Math.max(0, pulse.progress - 0.45));
      head.toArray(pulsePositions, i * 3);
      tail.toArray(trailPositions, i * 6);
      head.toArray(trailPositions, i * 6 + 3);
    });
    pulseGeometry.attributes['position'].needsUpdate = true;
    trailGeometry.attributes['position'].needsUpdate = true;

    hubSprites.forEach((sprite, k) => {
      const style = HUB_STYLE[hubs[k].primary ? 'primary' : 'secondary'];
      hubFlash[k] *= Math.exp(-dt * 2.8);
      sprite.scale.setScalar(style.scale * (1 + hubFlash[k] * 0.9));
      hubMaterials[k].opacity = style.opacity + hubFlash[k] * (1 - style.opacity);
    });
  };

  return {
    render(timeMs: number): void {
      const dt = lastTime === null ? 0 : Math.min((timeMs - lastTime) / 1000, 0.05);
      lastTime = timeMs;
      step(dt);
      renderer.render(scene, camera);
    },

    resize(width: number, height: number, focus: StackNetworkFocus | null): void {
      if (width === 0 || height === 0) {
        return;
      }
      renderer.setSize(width, height, false);
      const aspect = width / height;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();

      const visibleHeight = 2 * CAMERA_Z * Math.tan((FOV * Math.PI) / 360);
      const worldPerPixel = visibleHeight / height;
      const hasFocus = focus !== null && focus.width > 0 && focus.height > 0;
      let scale: number;
      if (hasFocus) {
        // Fit the sphere (plus perspective and labels) inside the focus box, so it is never cropped.
        scale = (Math.min(focus.width, focus.height) / 2) * worldPerPixel * FIT_RATIO;
        group.position.set(
          (focus.x + focus.width / 2 - width / 2) * worldPerPixel,
          (height / 2 - (focus.y + focus.height / 2)) * worldPerPixel,
          0,
        );
      } else {
        // No focus box (small screens): decorative background centered near the top.
        scale = Math.min(visibleHeight * aspect * 0.95, visibleHeight * 0.8) / 2;
        group.position.set(0, visibleHeight * 0.06, 0);
      }
      group.scale.setScalar(scale);
      fog.near = CAMERA_Z - scale * 0.2;
      fog.far = CAMERA_Z + scale * 2.4;

      for (const label of labelSprites) {
        label.visible = hasFocus;
      }
    },

    setPointer(x: number, y: number): void {
      pointer.x = x;
      pointer.y = y;
    },

    dispose(): void {
      for (const geometry of [edgeGeometry, nodeGeometry, pulseGeometry, trailGeometry]) {
        geometry.dispose();
      }
      for (const material of [edgeMaterial, nodeMaterial, pulseMaterial, trailMaterial, ...hubMaterials]) {
        material.dispose();
      }
      for (const label of labelSprites) {
        label.material.dispose();
      }
      for (const texture of [dotTexture, glowTexture, ...labelTextures]) {
        texture.dispose();
      }
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
