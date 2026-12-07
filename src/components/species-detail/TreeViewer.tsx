"use client";

import { useEffect, useRef, useState } from "react";
import {
  AmbientLight,
  Box3,
  CircleGeometry,
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Object3D,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { TreeForm, TreePartId } from "@/data/types";
import { buildTree, disposeTree, type TreeScene } from "./tree-scene";

const FOV = 35;
const CLICK_SLOP = 6;
const FOCUS_MS = 320;

type Props = {
  form: TreeForm;
  seed: string;
  label: string;
  selected: TreePartId | null;
  onSelect: (part: TreePartId | null) => void;
};

type Stage = {
  tree: TreeScene;
  camera: PerspectiveCamera;
  controls: OrbitControls;
  render: () => void;
  focus: (part: TreePartId | null) => void;
  setHover: (part: TreePartId | null) => void;
};

function cssColour(name: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function partOf(object: Object3D | null): TreePartId | null {
  for (let o = object; o; o = o.parent) {
    if (typeof o.userData.part === "string") return o.userData.part as TreePartId;
  }
  return null;
}

function materialsOf(group: Object3D): MeshStandardMaterial[] {
  const found = new Set<MeshStandardMaterial>();
  group.traverse((o) => {
    if (o instanceof Mesh && o.material instanceof MeshStandardMaterial) found.add(o.material);
  });
  return [...found];
}

/** Draws the schematic tree with three.js. Drag to turn it; click a part to select it. */
export default function TreeViewer({ form, seed, label, selected, onSelect }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Stage | null>(null);
  const onSelectRef = useRef(onSelect);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      // No WebGL (old device, disabled GPU): the part buttons beside the viewer still work.
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const canvas = renderer.domElement;
    canvas.className = "block size-full";
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", label);
    host.appendChild(canvas);

    const scene = new Scene();
    const tree = buildTree(form, seed);
    scene.add(tree.root);

    const ground = new Mesh(
      new CircleGeometry(Math.max(tree.width * 0.75, tree.height * 0.3), 48),
      new MeshStandardMaterial({ color: new Color(cssColour("--color-accent-moss", "#6E8A59")), roughness: 1 }),
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    scene.add(new HemisphereLight(0xf7f4ef, 0x5a4a3b, 1.6));
    scene.add(new AmbientLight(0xffffff, 0.35));
    const sun = new DirectionalLight(0xffffff, 2.2);
    sun.position.set(tree.width, tree.height * 1.6, tree.width * 0.8);
    scene.add(sun);

    const camera = new PerspectiveCamera(FOV, 1, 0.1, 1000);
    const controls = new OrbitControls(camera, canvas);
    controls.enableZoom = false; // keeps the mouse wheel scrolling the page
    controls.enablePan = false;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = 1.5;
    // One-finger vertical swipes scroll the page; horizontal ones turn the tree.
    canvas.style.touchAction = "pan-y";

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const render = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        renderer.render(scene, camera);
      });
    };
    controls.addEventListener("change", render);

    const wholeTree = () => {
      const box = new Box3().setFromObject(tree.root);
      return { centre: box.getCenter(new Vector3()), size: Math.max(tree.height, tree.width) };
    };
    const distanceFor = (size: number) => (size * 0.62) / Math.tan((FOV * Math.PI) / 360) / Math.min(camera.aspect, 1);

    let tween = 0;
    const focus = (part: TreePartId | null) => {
      const group = part ? tree.parts[part] : undefined;
      let centre: Vector3;
      let size: number;
      if (group) {
        const box = new Box3().setFromObject(group);
        centre = box.getCenter(new Vector3());
        const extent = box.getSize(new Vector3());
        size = Math.max(extent.x, extent.y, extent.z, tree.height * 0.25);
      } else {
        ({ centre, size } = wholeTree());
      }
      const viewDir = new Vector3().subVectors(camera.position, controls.target).normalize();
      const toPos = centre.clone().addScaledVector(viewDir, distanceFor(size));
      const fromPos = camera.position.clone();
      const fromTarget = controls.target.clone();
      cancelAnimationFrame(tween);
      if (reduceMotion) {
        camera.position.copy(toPos);
        controls.target.copy(centre);
        controls.update();
        return;
      }
      const began = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - began) / FOCUS_MS);
        const eased = 1 - Math.pow(1 - t, 3);
        camera.position.lerpVectors(fromPos, toPos, eased);
        controls.target.lerpVectors(fromTarget, centre, eased);
        controls.update();
        if (t < 1) tween = requestAnimationFrame(step);
      };
      tween = requestAnimationFrame(step);
    };

    const setHover = (part: TreePartId | null) => {
      for (const [id, group] of Object.entries(tree.parts)) {
        for (const m of materialsOf(group)) m.emissive.setHex(id === part ? 0x2a2418 : 0x000000);
      }
      canvas.style.cursor = part ? "pointer" : "grab";
      render();
    };

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      render();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    const start = wholeTree();
    controls.target.copy(start.centre);
    camera.position.set(0, start.centre.y + tree.height * 0.15, distanceFor(start.size));
    controls.update();

    const raycaster = new Raycaster();
    const pointer = new Vector2();
    const hit = (e: PointerEvent): TreePartId | null => {
      const rect = canvas.getBoundingClientRect();
      pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const visible = Object.values(tree.parts).filter((g) => materialsOf(g).some((m) => m.opacity > 0.5));
      return partOf(raycaster.intersectObjects(visible, true)[0]?.object ?? null);
    };

    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY };
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved <= CLICK_SLOP) onSelectRef.current(hit(e));
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.buttons === 0) setHover(hit(e));
    };
    const onLeave = () => setHover(null);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.style.cursor = "grab";

    stageRef.current = { tree, camera, controls, render, focus, setHover };

    return () => {
      stageRef.current = null;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(tween);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      controls.dispose();
      disposeTree(scene);
      renderer.dispose();
      canvas.remove();
    };
  }, [form, seed, label]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    for (const [id, group] of Object.entries(stage.tree.parts)) {
      const faded = selected !== null && id !== selected;
      for (const m of materialsOf(group)) {
        // Switching transparency changes the shader, so three.js has to recompile it.
        if (m.transparent !== faded) m.needsUpdate = true;
        m.transparent = faded;
        m.opacity = faded ? 0.16 : 1;
        m.depthWrite = !faded;
      }
    }
    stage.focus(selected);
    stage.render();
  }, [selected]);

  return (
    <div ref={hostRef} className="relative size-full">
      {failed && (
        <p className="grid size-full place-items-center p-6 text-center text-muted">
          This browser can&apos;t show the 3D model. Use the part buttons to read about each part.
        </p>
      )}
    </div>
  );
}
