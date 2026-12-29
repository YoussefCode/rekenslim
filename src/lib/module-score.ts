/** Uploaded modules reuse `vragen` for either a count or an array of answers. */
export function getModuleScore(result: Record<string, unknown> | null | undefined) {
  const firstNumber = (keys: string[]) => {
    for (const key of keys) {
      const value = result?.[key];
      if (typeof value !== 'number' && typeof value !== 'string') continue;
      if (typeof value === 'string' && !value.trim()) continue;
      const number = Number(value);
      if (Number.isFinite(number) && number >= 0) return number;
    }
    return null;
  };
  // `totaal` is only a historical score when a separate question count exists.
  const separateCount = firstNumber(['total', 'totalQuestions', 'total_questions', 'totaalVragen', 'vragen']);
  const score = firstNumber(['score', 'totaalGoed', 'goed']) ?? (separateCount !== null ? firstNumber(['totaal']) : null);
  const total = firstNumber(['total', 'totalQuestions', 'total_questions', 'totaalVragen', 'vragen', 'totaal']);
  const reported = firstNumber(['percentage']);
  const percentage = reported ?? (score !== null && total !== null && total > 0 ? score / total * 100 : null);
  return { score, total, percentage: percentage === null ? null : Math.max(0, Math.min(100, Math.round(percentage))) };
}