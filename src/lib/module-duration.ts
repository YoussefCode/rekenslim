type ModuleResult = Record<string, unknown>;

const nonNegativeNumber = (value: unknown): number | null => {
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  if (typeof value === 'string' && !value.trim()) return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
};

/** Only explicit duration fields: timestamps and per-question averages are not total time. */
export function getModuleDuration(result: ModuleResult): { seconds: number; source: 'module' | 'since-open' } | null {
  const units: Array<[string[], number]> = [
    [['duurMs', 'durationMs', 'duration_ms', 'totalDurationMs', 'elapsedMs'], 0.001],
    [['totaleTijdSec', 'durationSeconds', 'durationSec', 'elapsedSeconds', 'elapsedSec', 'tijdSec', 'duurSec', 'tijd_sec', 'totalTimeSeconds'], 1],
    [['tijdInMinuten', 'durationMinutes'], 60],
  ];
  for (const [keys, multiplier] of units) {
    for (const key of keys) {
      const value = nonNegativeNumber(result[key]);
      if (value !== null) return { seconds: value * multiplier, source: 'module' };
    }
  }
  const measured = nonNegativeNumber(result.moduleElapsedSeconds);
  return measured === null ? null : { seconds: measured, source: 'since-open' };
}

export function formatModuleDuration(seconds: number | null | undefined): string {
  if (seconds == null || !Number.isFinite(seconds) || seconds < 0) return 'Niet bekend';
  const rounded = Math.round(seconds);
  const minutes = Math.floor(rounded / 60);
  const remainder = rounded % 60;
  return remainder === 0 ? `${minutes} min` : `${minutes} min ${remainder} sec`;
}

export function addMeasuredModuleDuration(result: ModuleResult, elapsedSeconds: number | null): ModuleResult {
  if (getModuleDuration(result) !== null || elapsedSeconds === null || !Number.isFinite(elapsedSeconds) || elapsedSeconds < 0) return result;
  return { ...result, moduleElapsedSeconds: elapsedSeconds };
}