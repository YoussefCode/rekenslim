import { describe, expect, test } from "bun:test";
import { sortByLatestAttempt, sortByNewestCreated } from "../src/lib/domain-order";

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

describe("domeinen op laatste poging", () => {
  const list = [
    { id: "f2", created_at: "2026-12-16T08:51:00Z" },
    { id: "rekentest1", created_at: "2026-12-14T12:33:00Z" },
    { id: "leeg-nieuw", created_at: "2026-12-28T00:00:00Z" },
    { id: "leeg-oud", created_at: "2026-12-01T00:00:00Z" },
  ];
  const attempts = {
    f2: [{ submitted_at: "2026-12-29T19:08:00Z" }, { submitted_at: "2026-12-20T10:00:00Z" }],
    rekentest1: [{ submitted_at: "2026-12-29T20:15:00Z" }],
  };

  test("het domein dat het laatst is gemaakt door de leerling staat bovenaan", () => {
    expect(sortByLatestAttempt(list, attempts).map((d) => d.id)).toEqual([
      "rekentest1",
      "f2",
      "leeg-nieuw",
      "leeg-oud",
    ]);
  });
});
