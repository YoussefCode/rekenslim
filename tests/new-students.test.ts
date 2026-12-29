import { describe, expect, test } from "bun:test";
import { splitNewStudents } from "../src/lib/new-students";

const now = new Date("2026-12-29T12:00:00Z");
const students = [{ user_id: "a" }, { user_id: "b" }, { user_id: "c" }, { user_id: "d" }];

describe("nieuwe leerlingen", () => {
  test("leerlingen van de laatste zeven dagen staan apart, nieuwste bovenaan", () => {
    const { fresh, rest } = splitNewStudents(
      students,
      { a: "2026-12-25T10:00:00Z", b: "2026-12-10T10:00:00Z", c: "2026-12-28T10:00:00Z" },
      now,
    );
    expect(fresh.map((s) => s.user_id)).toEqual(["c", "a"]);
    expect(rest.map((s) => s.user_id)).toEqual(["b", "d"]);
  });

  test("na zeven dagen is een leerling niet meer nieuw", () => {
    const { fresh } = splitNewStudents(students, { a: "2026-12-22T11:59:00Z", b: "2026-12-22T12:01:00Z" }, now);
    expect(fresh.map((s) => s.user_id)).toEqual(["b"]);
  });
});
