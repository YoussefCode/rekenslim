/** Orders domains by the moment they were created, newest first. */
export const sortByNewestCreated = <T extends { created_at?: string | null }>(domains: T[]): T[] =>
  [...domains].sort((a, b) => createdTime(b) - createdTime(a));

const createdTime = (domain: { created_at?: string | null }) => {
  const value = domain.created_at ? new Date(domain.created_at).getTime() : Number.NaN;
  return Number.isNaN(value) ? Number.NEGATIVE_INFINITY : value;
};
