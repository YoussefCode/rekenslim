import { describe, expect, test } from "bun:test";
import { sortByNewestCreated } from "../src/lib/domain-order";

const domains = [
  { id: "oud", created_at: "2026-12-01T10:00:00Z" },
  { id: "nieuwst", created_at: "2026-12-29T08:30:00Z" },
  { id: "midden", created_at: "2026-12-15T21:00:00Z" },
];

describe("domeinen op aanmaaktijd", () => {
  test("het laatst gemaakte domein staat bovenaan", () => {
    expect(sortByNewestCreated(domains).map((d) => d.id)).toEqual(["nieuwst", "midden", "oud"]);
  });

  test("de originele lijst blijft ongewijzigd", () => {
    sortByNewestCreated(domains);
    expect(domains.map((d) => d.id)).toEqual(["oud", "nieuwst", "midden"]);
  });

  test("domeinen zonder aanmaaktijd staan onderaan", () => {
    const mixed = [
      { id: "geen", created_at: null },
      { id: "kapot", created_at: "geen datum" },
      { id: "goed", created_at: "2026-12-20T00:00:00Z" },
    ];
    expect(sortByNewestCreated(mixed).map((d) => d.id)).toEqual(["goed", "geen", "kapot"]);
  });
});
