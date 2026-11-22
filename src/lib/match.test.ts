import { describe, it, expect } from "vitest";
import { matchProperties, type Matchable } from "./match";

const base = { condition: null, status: "available", units_available: 3, areas: null, published: true };
const list: Matchable[] = [
  { ...base, code: "A", title: "Plot", category: "residential_land", transaction: "sale", price: 2_000_000, zones: { name: "Zone B" } },
  { ...base, code: "B", title: "House", category: "house", transaction: "rent", price: 500_000, zones: { name: "Zone D" } },
  { ...base, code: "C", title: "Big plot", category: "residential_land", transaction: "sale", price: 30_000_000, zones: { name: "Zone B" } },
  { ...base, code: "D", title: "Sold plot", category: "residential_land", transaction: "sale", price: 1_000_000, zones: { name: "Zone B" }, status: "sold" },
];

describe("free property matcher", () => {
  it("never suggests sold listings", () => expect(matchProperties(list, { budget: 0, zone: "", needs: "" }).map((p) => p.code)).not.toContain("D"));
  it("drops listings far above budget", () => expect(matchProperties(list, { budget: 5_000_000, zone: "Zone B", needs: "plot" }).map((p) => p.code)).toEqual(["A"]));
  it("ranks rent houses first when asked", () => expect(matchProperties(list, { budget: 18_000_000, zone: "", needs: "Rent house" })[0]?.code).toBe("B"));
});
