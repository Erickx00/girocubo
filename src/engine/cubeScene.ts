import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { gsap } from "gsap";
import {
  COLORS,
  COLOR_NAMES,
  applyMoves,
  type Face,
  type Move,
} from "./cubeEngine";
interface Cubie {
  body: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  home: THREE.Vector3;
}
interface Sticker {
  mesh: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  index: number;
}

const FACE_LAYER: Record<Face, number> = {
  U: 1,
  D: -1,
  R: 1,
  L: -1,
  F: 1,
  B: -1,
};
const FACE_AXIS: Record<Face, "x" | "y" | "z"> = {
  U: "y",
  D: "y",
  R: "x",
  L: "x",
  F: "z",
  B: "z",
};

export interface CubeView {
  stateString: string;
  turn?: Move;
  speed?: number;
  highlightIndices?: number[];
  highlightFace?: boolean;
  exploded?: boolean;
}
export function createCubeScene(el: HTMLDivElement) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!context) throw new Error("WebGL indisponível");
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(5.7, 5.6, 7.8);
  camera.lookAt(0, 0, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  el.appendChild(canvas);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9ba3b3, 1.75));
  const key = new THREE.DirectionalLight(0xfff6eb, 2.05);
  key.position.set(3, 7, 5);
  const rim = new THREE.DirectionalLight(0xcce2ff, 2.2);
  rim.position.set(-5, 3, -3);
  scene.add(key, rim);
  const root = new THREE.Group();
  scene.add(root);
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const cubies: Cubie[] = [],
    stickers: Sticker[] = [];
  const bodyGeometry = new RoundedBoxGeometry(0.986, 0.986, 0.986, 2, 0.097);
  const tileGeometry = new RoundedBoxGeometry(0.882, 0.882, 0.26, 3, 0.115);
  tileGeometry.scale(1, 1, 0.13);
  const dark = new THREE.MeshStandardMaterial({
    color: 0x15181d,
    roughness: 0.35,
    metalness: 0.12,
  });
  const faces: Array<[THREE.Vector3Tuple, number]> = [
    [[1, 0, 0], COLORS.red],
    [[-1, 0, 0], COLORS.orange],
    [[0, 1, 0], COLORS.white],
    [[0, -1, 0], COLORS.yellow],
    [[0, 0, 1], COLORS.green],
    [[0, 0, -1], COLORS.blue],
  ];

  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++)
      for (let z = -1; z <= 1; z++) {
        const body = new THREE.Mesh(bodyGeometry, dark);
        body.position.set(x, y, z);
        root.add(body);
        faces.forEach(([n, c], fi) => {
          if (x * n[0] + y * n[1] + z * n[2] < 1) return;
          const sticker = new THREE.Mesh(
            tileGeometry,
            new THREE.MeshStandardMaterial({ color: c, roughness: 0.46 }),
          );
          sticker.position.set(n[0] * 0.493, n[1] * 0.493, n[2] * 0.493);
          sticker.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 0, 1),
            new THREE.Vector3(...n),
          );
          body.add(sticker);
          let f: number, row: number, col: number;
          if (fi === 2) {
            f = 0;
            row = z + 1;
            col = x + 1;
          } else if (fi === 0) {
            f = 1;
            row = 1 - y;
            col = 1 - z;
          } else if (fi === 4) {
            f = 2;
            row = 1 - y;
            col = x + 1;
          } else if (fi === 3) {
            f = 3;
            row = 1 - z;
            col = x + 1;
          } else if (fi === 1) {
            f = 4;
            row = 1 - y;
            col = z + 1;
          } else {
            f = 5;
            row = 1 - y;
            col = 1 - x;
          }
          stickers.push({ mesh: sticker, index: f * 9 + row * 3 + col });
        });
        cubies.push({ body, home: new THREE.Vector3(x, y, z) });
      }

  let raf = 0;
  const render = () => {
    if (!raf)
      raf = requestAnimationFrame(() => {
        raf = 0;
        renderer.render(scene, camera);
      });
  };
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = el;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.zoom = Math.min(1, w / h) * 1.07;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    render();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(el);
  resize();
  const entrance = motion.matches
    ? null
    : gsap.from(root.scale, {
        x: 0.92,
        y: 0.92,
        z: 0.92,
        duration: 0.55,
        ease: "power3.out",
        onUpdate: render,
      });
  let current: CubeView | undefined;
  let active: gsap.core.Tween | undefined;
  let spread: gsap.core.Tween | undefined;
  const distance = { value: 1 };
  let fade: gsap.core.Tween | undefined;
  function paint(view: CubeView, previousHighlights?: number[]) {
    fade?.progress(1);
    const selected = new Set(view.highlightIndices);
    const previous = new Set(previousHighlights);
    const shades: {
      material: THREE.MeshStandardMaterial;
      base: THREE.Color;
      brightness: number;
      from: number;
    }[] = [];
    stickers.forEach(({ mesh: { material }, index }) => {
      const focused = selected.has(index);
      const color =
        COLORS[COLOR_NAMES[view.stateString[index]]] ?? COLORS.black;
      material.color.setHex(color);
      if (color === COLORS.white && !focused)
        material.color.multiplyScalar(0.86);
      material.emissive.setHex(color);
      material.emissiveIntensity = focused ? 0.36 : 0;
      const brightness = selected.size && !focused ? 0.22 : 1;
      const from = previous.has(index) ? 1 : 0.22;
      if (previous.size && !motion.matches && from !== brightness) {
        shades.push({
          material,
          base: material.color.clone(),
          brightness,
          from,
        });
        material.color.multiplyScalar(from);
        return;
      }
      material.color.multiplyScalar(brightness);
    });
    if (shades.length) {
      const mix = { value: 0 };
      fade = gsap.to(mix, {
        value: 1,
        duration: 0.18,
        ease: "power2.out",
        onUpdate() {
          for (const { material, base, brightness, from } of shades) {
            material.color
              .copy(base)
              .multiplyScalar(from + (brightness - from) * mix.value);
          }
          render();
        },
      });
    }
    render();
  }
  function update(view: CubeView) {
    const prev = current;
    current = view;
    if (Boolean(prev?.exploded) !== Boolean(view.exploded)) {
      entrance?.kill();
      spread?.kill();
      spread = gsap.to(distance, {
        value: view.exploded ? 1.48 : 1,
        duration: motion.matches ? 0 : 0.32,
        onUpdate: () => {
          root.scale.setScalar(1 / Math.pow(distance.value, 0.63));
          cubies.forEach(({ body, home }) =>
            body.position.copy(home).multiplyScalar(distance.value),
          );
          render();
        },
      });
    }
    if (
      prev?.stateString === view.stateString &&
      prev.highlightIndices === view.highlightIndices
    )
      return;
    // Finish an interrupted move before starting the next one. A seek paints its destination directly.
    active?.progress(1);
    const name = view.turn;
    if (
      !prev ||
      !name ||
      motion.matches ||
      applyMoves(prev.stateString, [name]) !== view.stateString
    ) {
      paint(
        view,
        prev?.stateString === view.stateString
          ? prev.highlightIndices
          : undefined,
      );
      return;
    }
    const face = name[0] as Face,
      layer = FACE_LAYER[face],
      axis = FACE_AXIS[face];
    const pivot = new THREE.Group();
    root.add(pivot);
    const selected = cubies.filter((c) => c.home[axis] === layer);
    selected.forEach((c) => pivot.add(c.body));
    const amount = name.endsWith("2") ? 2 : 1;
    const sign = name.endsWith("'") ? layer : -layer;
    active = gsap.to(pivot.rotation, {
      [axis]: (sign * amount * Math.PI) / 2,
      duration: (amount === 2 ? 0.52 : 0.4) / (view.speed ?? 1),
      ease: "power2.inOut",
      onUpdate: render,
      onComplete() {
        selected.forEach((c) => root.add(c.body));
        root.remove(pivot);
        active = undefined;
        // A face in the guided demo rotates in place. Lesson highlights travel with the pieces instead.
        paint(view, view.highlightFace ? prev.highlightIndices : undefined);
      },
    });
  }
  function orbit(dx: number, dy: number) {
    root.rotation.y += dx;
    root.rotation.x += dy;
    render();
  }
  function reset() {
    root.rotation.set(0, 0, 0);
    render();
  }
  let pointer: PointerEvent | undefined;
  canvas.onpointerdown = (e) => {
    if (pointer || e.button !== 0) return;
    pointer = e;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (pointer?.pointerId !== e.pointerId) return;
    orbit(
      (e.clientX - pointer.clientX) * 0.009,
      (e.clientY - pointer.clientY) * 0.009,
    );
    pointer = e;
  };
  canvas.onlostpointercapture =
    canvas.onpointerup =
    canvas.onpointercancel =
      (e: PointerEvent) => {
        if (pointer?.pointerId === e.pointerId) pointer = undefined;
      };
  canvas.addEventListener("webglcontextrestored", render);
  function dispose() {
    observer.disconnect();
    fade?.kill();
    active?.kill();
    spread?.kill();
    entrance?.kill();
    cancelAnimationFrame(raf);
    stickers.forEach((s) => s.mesh.material.dispose());
    dark.dispose();
    bodyGeometry.dispose();
    tileGeometry.dispose();
    canvas.removeEventListener("webglcontextrestored", render);
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }
  return { update, orbit, reset, dispose };
}
