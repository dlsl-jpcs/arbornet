/**
 * Builds a schematic tree from a `TreeForm` as plain three.js objects, with no renderer, so it can
 * be tested without WebGL. Each clickable part is a group named after its part id, and every mesh
 * in it carries `userData.part` for hit testing. Flowers and fruit are drawn larger than life so
 * they can be seen and clicked on a whole tree.
 */
import {
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  Shape,
  SphereGeometry,
  Vector3,
  type BufferGeometry,
  type Object3D,
} from "three";
import type { TreeForm, TreePartId } from "@/data/types";

export type TreeScene = {
  root: Group;
  parts: Partial<Record<TreePartId, Group>>;
  height: number;
  width: number;
};

/** Small deterministic random generator, so a species always gets the same tree. */
function seededRandom(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

function material(colour: string, side?: typeof DoubleSide) {
  return new MeshStandardMaterial({ color: colour, flatShading: true, roughness: 0.9, side });
}

function partGroup(id: TreePartId): Group {
  const g = new Group();
  g.name = id;
  return g;
}

function addMesh(group: Group, geometry: BufferGeometry, mat: MeshStandardMaterial): Mesh {
  const mesh = new Mesh(geometry, mat);
  mesh.userData.part = group.name;
  group.add(mesh);
  return mesh;
}

/** A tapered cylinder from `from` to `to`. */
function limb(from: Vector3, to: Vector3, r0: number, r1: number): { geometry: CylinderGeometry; place: (m: Object3D) => void } {
  const dir = new Vector3().subVectors(to, from);
  const geometry = new CylinderGeometry(r1, r0, dir.length(), 7);
  return {
    geometry,
    place: (m) => {
      m.position.copy(from).addScaledVector(dir, 0.5);
      m.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), dir.clone().normalize());
    },
  };
}

type Blob = { centre: Vector3; radius: number };

/** Where the leaf clusters go, for each crown shape. */
function crownBlobs(form: TreeForm, rand: () => number): Blob[] {
  const { height: H, crownWidth: W, crownDepth } = form;
  const depth = H * crownDepth;
  const base = H - depth;
  const blobs: Blob[] = [];
  const around = (rx: number, ry: number, cy: number, count: number, size: number, offset = new Vector3()) => {
    for (let i = 0; i < count; i++) {
      // Points inside an ellipsoid, pushed toward its shell so the crown reads as solid.
      const u = rand() * Math.PI * 2;
      const v = Math.acos(2 * rand() - 1);
      const r = 0.55 + 0.45 * Math.cbrt(rand());
      blobs.push({
        centre: new Vector3(
          offset.x + rx * r * Math.sin(v) * Math.cos(u),
          cy + ry * r * Math.cos(v),
          offset.z + rx * r * Math.sin(v) * Math.sin(u),
        ),
        radius: size * (0.75 + rand() * 0.5),
      });
    }
  };

  switch (form.crownShape) {
    case "umbrella":
      around(W / 2 - W * 0.1, depth * 0.32, base + depth * 0.55, 38, W * 0.14);
      break;
    case "round":
      around(W / 2 - W * 0.12, depth / 2 - depth * 0.1, base + depth / 2, 34, W * 0.17);
      break;
    case "irregular":
      for (let c = 0; c < 4; c++) {
        const a = (c / 4) * Math.PI * 2 + rand();
        const offset = new Vector3(Math.cos(a) * W * 0.22, 0, Math.sin(a) * W * 0.22);
        around(W * 0.24, depth * 0.28, base + depth * (0.4 + rand() * 0.3), 10, W * 0.13, offset);
      }
      break;
    case "conical": {
      // Overlapping tiers so the cone reads as one crown rather than stacked discs.
      const tiers = 12;
      for (let t = 0; t < tiers; t++) {
        const k = t / tiers;
        const y = base + depth * k;
        const ring = (W / 2) * (1 - k) * 0.7;
        const count = Math.max(3, Math.round(10 * (1 - k)));
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + rand() * 0.6;
          blobs.push({
            centre: new Vector3(Math.cos(a) * ring, y + (rand() - 0.5) * depth * 0.04, Math.sin(a) * ring),
            radius: W * 0.16 * (1 - k * 0.55),
          });
        }
      }
      blobs.push({ centre: new Vector3(0, H - W * 0.06, 0), radius: W * 0.07 });
      break;
    }
  }
  return blobs;
}

/** A point on the outside of a leaf cluster, facing away from the trunk; `up` biases it upward or downward. */
function surfacePoint(blobs: Blob[], rand: () => number, up: number, crownMid: Vector3): Vector3 {
  const blob = blobs[Math.floor(rand() * blobs.length)];
  const outward = new Vector3().subVectors(blob.centre, crownMid).setY(0).normalize();
  const dir = new Vector3(rand() - 0.5, up + (rand() - 0.5) * 0.6, rand() - 0.5).add(outward).normalize();
  return blob.centre.clone().addScaledVector(dir, blob.radius * 0.92);
}

export function buildTree(form: TreeForm, seed: string): TreeScene {
  const rand = seededRandom(seed);
  const { height: H, crownWidth: W, crownDepth } = form;
  // A true-to-scale trunk reads as a thin stick under a big crown, so it's drawn thicker.
  const trunkGirth = form.trunkGirth * 1.8;
  const base = H - H * crownDepth;
  const root = new Group();
  const parts: TreeScene["parts"] = {};

  // Trunk, branches and buttresses.
  const trunk = partGroup("trunk");
  const bark = material(form.barkColour);
  const conical = form.crownShape === "conical";
  const lean = form.crownShape === "irregular" ? W * 0.05 : 0;
  const top = new Vector3(lean, conical ? H * 0.94 : base + H * crownDepth * 0.35, 0);
  const stem = limb(new Vector3(0, 0, 0), top, trunkGirth / 2, trunkGirth * (conical ? 0.08 : 0.28));
  stem.place(addMesh(trunk, stem.geometry, bark));

  const branchCount = conical ? 0 : 5;
  for (let i = 0; i < branchCount; i++) {
    const a = (i / branchCount) * Math.PI * 2 + rand() * 0.8;
    const from = new Vector3(lean * 0.8, base + rand() * H * crownDepth * 0.15, 0);
    const reach = W * (0.26 + rand() * 0.12);
    const to = new Vector3(Math.cos(a) * reach, from.y + H * crownDepth * (0.3 + rand() * 0.25), Math.sin(a) * reach);
    const b = limb(from, to, trunkGirth * 0.2, trunkGirth * 0.07);
    b.place(addMesh(trunk, b.geometry, bark));
  }

  if (form.buttress) {
    const fin = new Shape();
    const reach = trunkGirth * 1.6;
    const rise = Math.min(H * 0.12, trunkGirth * 3.5);
    fin.moveTo(0, 0);
    fin.lineTo(reach, 0);
    fin.quadraticCurveTo(trunkGirth * 0.35, rise * 0.25, 0, rise);
    fin.lineTo(0, 0);
    const finGeometry = new ExtrudeGeometry(fin, { depth: trunkGirth * 0.14, bevelEnabled: false });
    finGeometry.translate(0, 0, -trunkGirth * 0.07);
    for (let i = 0; i < 5; i++) {
      const m = addMesh(trunk, finGeometry, bark);
      m.rotation.y = (i / 5) * Math.PI * 2 + rand() * 0.4;
    }
  }
  root.add(trunk);
  parts.trunk = trunk;

  // Leaves: clusters of low-poly blobs.
  const leaves = partGroup("leaves");
  const leafMat = material(form.leafColour);
  const blobGeometry = new IcosahedronGeometry(1, 1);
  const blobs = crownBlobs(form, rand);
  for (const b of blobs) {
    const m = addMesh(leaves, blobGeometry, leafMat);
    m.position.copy(b.centre);
    m.scale.set(b.radius, b.radius * 0.8, b.radius);
    m.rotation.set(rand() * Math.PI, rand() * Math.PI, 0);
  }
  root.add(leaves);
  parts.leaves = leaves;

  const crownMid = new Vector3(0, base + (H - base) / 2, 0);
  const size = W * 0.028;

  if (form.flowers) {
    const flowers = partGroup("flowers");
    const mat = material(form.flowers.colour);
    const geometry = new IcosahedronGeometry(size, 0);
    for (let i = 0; i < 46; i++) {
      addMesh(flowers, geometry, mat).position.copy(surfacePoint(blobs, rand, 0.8, crownMid));
    }
    root.add(flowers);
    parts.flowers = flowers;
  }

  if (form.fruit) {
    const fruit = partGroup("fruit");
    const { kind, colour } = form.fruit;
    const mat = material(colour, kind === "winged-nut" || kind === "disc-pod" ? DoubleSide : undefined);
    const body =
      kind === "disc-pod"
        ? new CylinderGeometry(size * 1.5, size * 1.5, size * 0.25, 10)
        : kind === "cone"
          ? new SphereGeometry(size * 1.2, 7, 5)
          : new SphereGeometry(size * (kind === "drupe" ? 0.7 : 0.95), 7, 5);
    const wing = kind === "winged-nut" ? new PlaneGeometry(size * 0.9, size * 4) : undefined;
    for (let i = 0; i < 24; i++) {
      const at = surfacePoint(blobs, rand, -0.5, crownMid);
      const m = addMesh(fruit, body, mat);
      m.position.copy(at);
      m.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      if (kind === "cone") m.scale.set(1, 1.25, 1);
      if (wing) {
        for (const side of [-1, 1]) {
          const w = addMesh(fruit, wing, mat);
          w.position.copy(at).add(new Vector3(side * size * 0.6, size * 2, 0));
          w.rotation.z = side * 0.25;
        }
      }
    }
    root.add(fruit);
    parts.fruit = fruit;
  }

  return { root, parts, height: H, width: W };
}

/** Frees every geometry and material under `object`. Shared ones are disposed once. */
export function disposeTree(object: Object3D) {
  const done = new Set<{ dispose: () => void }>();
  object.traverse((o) => {
    if (o instanceof Mesh) {
      done.add(o.geometry);
      [o.material].flat().forEach((m) => done.add(m));
    }
  });
  done.forEach((d) => d.dispose());
}
