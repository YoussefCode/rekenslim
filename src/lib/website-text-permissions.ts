// UI guard only; the existing content RLS policies enforce write access.
export function canEditWebsiteText(userId: string | undefined, isAdmin: unknown): boolean {
  return !!userId && isAdmin === true;
}