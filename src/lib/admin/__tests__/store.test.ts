import type { AdminSeed, AdminSpecies } from "@/data/types";

const sp = (slug: string): AdminSpecies => ({
  slug,
  commonName: slug,
  scientificName: slug,
  kind: "plants",
  taxonomy: { top: "T", class: "C", order: "O", family: "F", genus: "G" },
  photoAspect: 1,
  iucn: "Not Evaluated",
  endemicity: "Native",
  traits: {},
  notes: {},
  text: {},
  photos: { parts: {} },
  updatedAt: "2026-12-01T00:00:00.000Z",
});

const seed = (): AdminSeed => ({
  species: [sp("narra"), sp("banaba")],
  schema: { plants: [], animals: [] },
  posts: [],
  publications: [],
});

// The store keeps module-level state, so each test loads a fresh copy.
async function load() {
  vi.resetModules();
  localStorage.clear();
  const store = await import("../store");
  const api = await import("../api");
  return { store, api };
}

describe("demo admin store", () => {
  it("starts from the seed and saves it", async () => {
    const { store } = await load();
    store.initStore(seed());
    expect(store.getData()?.species).toHaveLength(2);
    expect(JSON.parse(localStorage.getItem("arbornet-admin-v1")!).species).toHaveLength(2);
  });

  it("prefers saved data over the seed on the next visit", async () => {
    const first = await load();
    first.store.initStore(seed());
    first.api.saveSpecies(sp("kapok"));
    vi.resetModules();
    const again = await import("../store");
    again.initStore(seed());
    expect(again.getData()?.species.map((s) => s.slug)).toContain("kapok");
  });

  it("ignores corrupt saved data", async () => {
    const { store } = await load();
    localStorage.setItem("arbornet-admin-v1", "{not json");
    store.initStore(seed());
    expect(store.getData()?.species).toHaveLength(2);
  });

  it("adds, edits (including a slug change) and deletes species", async () => {
    const { store, api } = await load();
    store.initStore(seed());
    expect(api.saveSpecies(sp("kapok")).ok).toBe(true);
    expect(store.getData()?.species).toHaveLength(3);
    expect(api.saveSpecies({ ...sp("kapok-renamed"), commonName: "Kapok" }, "kapok").ok).toBe(true);
    const slugs = store.getData()!.species.map((s) => s.slug);
    expect(slugs).toContain("kapok-renamed");
    expect(slugs).not.toContain("kapok");
    expect(api.deleteSpecies("kapok-renamed").ok).toBe(true);
    expect(store.getData()?.species).toHaveLength(2);
  });

  it("refuses a duplicate slug and leaves the data alone", async () => {
    const { store, api } = await load();
    store.initStore(seed());
    const result = api.saveSpecies(sp("narra"));
    expect(result).toEqual({ ok: false, error: expect.stringMatching(/already uses/) });
    expect(store.getData()?.species).toHaveLength(2);
  });

  it("reports a full browser storage and does not pretend the change was saved", async () => {
    const { store, api } = await load();
    store.initStore(seed());
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    const result = api.saveSpecies(sp("kapok"));
    spy.mockRestore();
    expect(result).toEqual({ ok: false, error: expect.stringMatching(/storage is full/) });
    expect(store.getData()?.species.map((s) => s.slug)).not.toContain("kapok");
  });

  it("notifies subscribers on change and stops after unsubscribe", async () => {
    const { store, api } = await load();
    store.initStore(seed());
    const listener = vi.fn();
    const off = store.subscribe(listener);
    api.saveSpecies(sp("kapok"));
    expect(listener).toHaveBeenCalledTimes(1);
    off();
    api.saveSpecies(sp("duhat"));
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("saves a changed schema together with the species it updated", async () => {
    const { store, api } = await load();
    store.initStore(seed());
    const changed = { ...sp("narra"), traits: { "leaf.shape": "Egg-shaped" } };
    const schema = { plants: [{ id: "leaf", label: "Leaf", fields: [] }], animals: [] };
    expect(api.saveSchema(schema, [changed, sp("banaba")]).ok).toBe(true);
    expect(store.getData()?.schema.plants[0].id).toBe("leaf");
    expect(store.getData()?.species[0].traits["leaf.shape"]).toBe("Egg-shaped");
  });

  it("resets to the seed", async () => {
    const { store, api } = await load();
    store.initStore(seed());
    api.saveSpecies(sp("kapok"));
    expect(store.resetStore().ok).toBe(true);
    expect(store.getData()?.species).toHaveLength(2);
  });
});
