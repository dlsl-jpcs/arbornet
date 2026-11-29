import { getFeaturedSpecies, getHomeStats, getLatestPosts } from "@/data/home";

describe("home placeholder data", () => {
  it("limits latest posts", async () => {
    expect(await getLatestPosts(2)).toHaveLength(2);
  });

  it("leads the plant showcase with Narra", async () => {
    const featured = await getFeaturedSpecies();
    expect(featured.plants[0]).toMatchObject({ commonName: "Narra", scientificName: "Pterocarpus indicus" });
    expect(featured.plants).toHaveLength(3);
    expect(featured.animals).toHaveLength(3);
  });

  it("returns the hero counts", async () => {
    expect(await getHomeStats()).toEqual({ total: 128, plants: 86, animals: 42 });
  });
});
