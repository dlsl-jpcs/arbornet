import { Mesh, type Object3D } from "three";
import { buildTree } from "@/components/species-detail/tree-scene";
import { TREE_FORMS } from "@/data/tree-forms";

const meshes = (o: Object3D) => {
  const found: Mesh[] = [];
  o.traverse((c) => {
    if (c instanceof Mesh) found.push(c);
  });
  return found;
};

describe("buildTree", () => {
  it("builds one named, clickable group per part", () => {
    const { root, parts } = buildTree(TREE_FORMS.narra, "narra");
    expect(Object.keys(parts).sort()).toEqual(["flowers", "fruit", "leaves", "trunk"]);
    for (const [id, group] of Object.entries(parts)) {
      expect(group.name).toBe(id);
      expect(group.parent).toBe(root);
      const inside = meshes(group);
      expect(inside.length, id).toBeGreaterThan(0);
      for (const m of inside) expect(m.userData.part).toBe(id);
    }
  });

  it("leaves out parts the form doesn't have", () => {
    const { parts } = buildTree(TREE_FORMS.almaciga, "almaciga");
    expect(parts.flowers).toBeUndefined();
    expect(parts.fruit).toBeDefined();
  });

  it("draws the same tree for the same species every time", () => {
    const a = meshes(buildTree(TREE_FORMS.molave, "molave").root).map((m) => m.position.toArray());
    const b = meshes(buildTree(TREE_FORMS.molave, "molave").root).map((m) => m.position.toArray());
    expect(a).toEqual(b);
  });

  it("keeps the tree within its stated height and crown", () => {
    for (const [slug, form] of Object.entries(TREE_FORMS)) {
      for (const m of meshes(buildTree(form, slug).root)) {
        expect(m.position.y, slug).toBeLessThanOrEqual(form.height * 1.05);
        expect(Math.hypot(m.position.x, m.position.z), slug).toBeLessThanOrEqual(form.crownWidth * 0.6);
      }
    }
  });
});
