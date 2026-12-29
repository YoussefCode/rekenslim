/** Orders domains by the moment they were created, newest first. */
export const sortByNewestCreated = <T extends { created_at?: string | null }>(domains: T[]): T[] =>
  [...domains].sort((a, b) => createdTime(b) - createdTime(a));

const createdTime = (domain: { created_at?: string | null }) => {
  const value = domain.created_at ? new Date(domain.created_at).getTime() : Number.NaN;
  return Number.isNaN(value) ? Number.NEGATIVE_INFINITY : value;
};

const toTime = (value?: string | null) => {
  const time = value ? new Date(value).getTime() : Number.NaN;
  return Number.isNaN(time) ? Number.NEGATIVE_INFINITY : time;
};

/**
 * Orders domains by the moment the pupil last completed them, newest first.
 * Domains without any attempt follow, newest created first.
 */
export const sortByLatestAttempt = <T extends { id: string; created_at?: string | null }>(
  domains: T[],
  attemptsByDomain: Record<string, Array<{ submitted_at?: string | null }> | undefined>,
): T[] => {
  const latest = new Map(
    domains.map((domain) => [
      domain.id,
      Math.max(Number.NEGATIVE_INFINITY, ...(attemptsByDomain[domain.id] || []).map((a) => toTime(a.submitted_at))),
    ]),
  );
  return [...domains].sort((a, b) => {
    const latestA = latest.get(a.id)!;
    const latestB = latest.get(b.id)!;
    if (latestA !== latestB) return latestB > latestA ? 1 : -1;
    return createdTime(b) - createdTime(a);
  });
};
