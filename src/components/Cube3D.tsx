import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import {
  COLORS,
  COLOR_NAMES,
  isMove,
  type Face,
  type Move,
} from "../engine/cubeEngine";
interface Cube3DProps {
  moveSignal?: number;
  moveName?: string;
  exploded?: number;
  highlightIndices?: number[];
  stateString?: string;
}
interface Cubie {
  body: THREE.Mesh<THREE.BoxGeometry, THREE.MeshPhysicalMaterial>;
  home: THREE.Vector3;
}
interface Sticker {
  mesh: THREE.Mesh<THREE.BoxGeometry, THREE.MeshPhysicalMaterial>;
  index: number;
}
interface CubeApi {
  root: THREE.Group;
  cubies: Cubie[];
  stickers: Sticker[];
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
export default function Cube3D({
  moveSignal = 0,
  moveName = "",
  exploded = 0,
  highlightIndices = [],
  stateString = "UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB",
}: Cube3DProps) {
  const host = useRef<HTMLDivElement>(null),
    api = useRef<CubeApi | null>(null),
    turnQueue = useRef<Move[]>([]),
    isTurning = useRef(false),
    latestState = useRef(stateString);
  latestState.current = stateString;
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const scene = new THREE.Scene(),
      camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(6, 5, 7);
    camera.lookAt(0, 0, 0);
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x7b8792, 2));
    const key = new THREE.DirectionalLight(0xffffff, 3);
    key.position.set(4, 7, 6);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xb9d8ff, 1.2);
    fill.position.set(-5, 2, -4);
    scene.add(fill);
    const root = new THREE.Group();
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    root.scale.setScalar(reduceMotion ? 1 : 0.88);
    root.position.y = reduceMotion ? 0 : -0.45;
    scene.add(root);
    const entrance = gsap.timeline({ paused: reduceMotion });
    entrance
      .to(root.position, { y: 0, duration: 0.85, ease: "power3.out" })
      .to(
        root.scale,
        { x: 1, y: 1, z: 1, duration: 0.85, ease: "power3.out" },
        0,
      );
    const floatMotion = gsap.to(root.position, {
      y: 0.08,
      duration: 2.8,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
      delay: 0.9,
      paused: reduceMotion,
    });
    const cubies: Cubie[] = [],
      dark = new THREE.MeshPhysicalMaterial({
        color: COLORS.black,
        roughness: 0.28,
        metalness: 0.08,
        clearcoat: 0.5,
      });
    const faces: Array<[THREE.Vector3Tuple, number]> = [
      [[1, 0, 0], COLORS.red],
      [[-1, 0, 0], COLORS.orange],
      [[0, 1, 0], COLORS.white],
      [[0, -1, 0], COLORS.yellow],
      [[0, 0, 1], COLORS.green],
      [[0, 0, -1], COLORS.blue],
    ];
    const stickers: Sticker[] = [];
    for (let x = -1; x <= 1; x++)
      for (let y = -1; y <= 1; y++)
        for (let z = -1; z <= 1; z++) {
          const body = new THREE.Mesh(
            new THREE.BoxGeometry(0.96, 0.96, 0.96),
            dark,
          );
          body.position.set(x, y, z);
          root.add(body);
          faces.forEach(([n, c], fi) => {
            if (x * n[0] + y * n[1] + z * n[2] < 1) return;
            const sticker = new THREE.Mesh(
              new THREE.BoxGeometry(0.78, 0.78, 0.025),
              new THREE.MeshPhysicalMaterial({
                color: c,
                roughness: 0.24,
                metalness: 0.02,
                clearcoat: 0.8,
                emissive: c,
                emissiveIntensity: 0,
                transparent: true,
                opacity: 1,
              }),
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
              row = 1 - z;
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
              row = z + 1;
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
    const resize = () => {
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    let raf = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      renderer.render(scene, camera);
    };
    draw();
    let drag: [number, number] | null = null;
    const down = (e: PointerEvent) => {
        drag = [e.clientX, e.clientY];
        renderer.domElement.setPointerCapture(e.pointerId);
      },
      move = (e: PointerEvent) => {
        if (drag) {
          root.rotation.y += (e.clientX - drag[0]) * 0.008;
          root.rotation.x += (e.clientY - drag[1]) * 0.008;
          drag = [e.clientX, e.clientY];
        }
      },
      up = () => (drag = null);
    renderer.domElement.addEventListener("pointerdown", down);
    renderer.domElement.addEventListener("pointermove", move);
    renderer.domElement.addEventListener("pointerup", up);
    api.current = { root, cubies, stickers };
    return () => {
      entrance.kill();
      floatMotion.kill();
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.dispose();
      root.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          if (Array.isArray(object.material))
            object.material.forEach((material) => material.dispose());
          else object.material.dispose();
        }
      });
      renderer.domElement.removeEventListener("pointerdown", down);
      renderer.domElement.removeEventListener("pointermove", move);
      renderer.domElement.removeEventListener("pointerup", up);
      el.removeChild(renderer.domElement);
    };
  }, []);
  useEffect(() => {
    if (!api.current || moveName) return;
    api.current.stickers.forEach(({ mesh, index }) => {
      const code = stateString[index];
      mesh.material.color.setHex(COLORS[COLOR_NAMES[code]] ?? COLORS.black);
    });
  }, [stateString, moveName]);
  useEffect(() => {
    const cubeApi = api.current;
    if (!cubeApi) return;
    const selected = new Set(highlightIndices);
    cubeApi.stickers.forEach(({ mesh, index }) => {
      const base = COLORS[COLOR_NAMES[stateString[index]]] ?? COLORS.black;
      const highlighted = selected.has(index);
      mesh.material.emissive.setHex(highlighted ? base : COLORS.black);
      gsap.to(mesh.material, {
        opacity: highlighted ? 1 : 0.58,
        emissiveIntensity: highlighted ? 1 : 0,
        duration: 0.32,
        ease: "power2.out",
      });
    });
  }, [highlightIndices, stateString]);
  useEffect(() => {
    const cubeApi = api.current;
    if (!cubeApi || !moveName) return;
    turnQueue.current.push(...moveName.split(/\s+/).filter(isMove));
    if (isTurning.current) return;
    isTurning.current = true;
    const turn = () => {
      const name = turnQueue.current.shift();
      if (!name) {
        // Keep the logical facelet model authoritative after a turn sequence.
        // Repaint the face slots from its latest state to avoid visual drift
        // when users jump quickly between tutorial steps.
        cubeApi.cubies.forEach(({ body, home }) => {
          body.position.copy(home);
          body.rotation.set(0, 0, 0);
        });
        cubeApi.stickers.forEach(({ mesh, index }) => {
          const code = latestState.current[index];
          mesh.material.color.setHex(COLORS[COLOR_NAMES[code]] ?? COLORS.black);
        });
        isTurning.current = false;
        return;
      }
      const face = name[0] as Face | undefined;
      if (!face || !"UDRLFB".includes(face)) {
        turn();
        return;
      }
      const layer = FACE_LAYER[face],
        axis = FACE_AXIS[face],
        amount = name.endsWith("2") ? 2 : 1,
        prime = name.includes("'"),
        sign = (layer === 1 ? -1 : 1) * (prime ? -1 : 1),
        pivot = new THREE.Group(),
        { root, cubies } = cubeApi;
      root.add(pivot);
      // Reparent the selected slice around one shared pivot, then snap it back to
      // the integer grid to prevent drift across repeated quarter turns.
      const selected = cubies.filter(
        (c) => Math.round(c.body.position[axis]) === layer,
      );
      selected.forEach((c) => pivot.attach(c.body));
      const started = performance.now(),
        duration = 420 / amount;
      const frame = (now: number) => {
        const p = Math.min((now - started) / duration, 1),
          ease = 1 - Math.pow(1 - p, 4);
        pivot.rotation[axis] = ((sign * Math.PI) / 2) * amount * ease;
        if (p < 1) requestAnimationFrame(frame);
        else {
          pivot.updateMatrixWorld(true);
          selected.forEach((c) => {
            root.attach(c.body);
            c.body.position.set(
              Math.round(c.body.position.x),
              Math.round(c.body.position.y),
              Math.round(c.body.position.z),
            );
            c.body.rotation.set(
              (Math.round(c.body.rotation.x / (Math.PI / 2)) * Math.PI) / 2,
              (Math.round(c.body.rotation.y / (Math.PI / 2)) * Math.PI) / 2,
              (Math.round(c.body.rotation.z / (Math.PI / 2)) * Math.PI) / 2,
            );
          });
          root.remove(pivot);
          turn();
        }
      };
      requestAnimationFrame(frame);
    };
    turn();
  }, [moveSignal]);
  useEffect(() => {
    api.current?.cubies.forEach((c) =>
      c.body.position.lerp(
        c.home.clone().multiplyScalar(1 + exploded * 0.26),
        0.45,
      ),
    );
  }, [exploded]);
  return (
    <div
      className="cube-canvas"
      ref={host}
      aria-label="Cubo mágico tridimensional; arraste para orbitar"
    />
  );
}
