/** Een leerling telt als nieuw tot zeven dagen na het aanmaken van het account. */
export const NEW_STUDENT_DAYS = 7;

export function splitNewStudents<T extends { user_id: string }>(
  students: T[],
  createdAtByUserId: Record<string, string | null | undefined>,
  now: Date = new Date(),
): { fresh: T[]; rest: T[] } {
  const limit = now.getTime() - NEW_STUDENT_DAYS * 24 * 60 * 60 * 1000;
  const time = (s: T) => {
    const value = createdAtByUserId[s.user_id];
    const ms = value ? new Date(value).getTime() : NaN;
    return Number.isFinite(ms) ? ms : null;
  };
  const fresh: T[] = [];
  const rest: T[] = [];
  for (const student of students) {
    const ms = time(student);
    (ms !== null && ms >= limit ? fresh : rest).push(student);
  }
  fresh.sort((a, b) => (time(b) ?? 0) - (time(a) ?? 0));
  return { fresh, rest };
}
