type ModuleResult = Record<string, unknown>;

export type ModuleDurationSource = 'module' | 'module-timestamps' | 'since-open';

export interface ModuleDuration {
  seconds: number;
  source: ModuleDurationSource;
}

const MAX_REASONABLE_SECONDS = 8 * 60 * 60;

const nonNegativeNumber = (value: unknown): number | null => {
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  if (typeof value === 'string' && !value.trim()) return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
};

/** Only full ISO timestamps sent by the module itself; clock times without a date are useless here. */
const parseTimestamp = (value: unknown): number | null => {
  if (typeof value !== 'string' || !value.trim()) return null;
  const parsed = Date.parse(value.trim());
  return Number.isNaN(parsed) ? null : parsed;
};

const START_KEYS = ['gestartOp', 'startOp', 'begintijd', 'startTijd', 'startedAt', 'startTime'];
const END_KEYS = ['ingeleverdOp', 'eindTijd', 'eindOp', 'submittedAt', 'finishedAt', 'endTime', 'bijgewerktOp', 'updatedAt'];

const firstTimestamp = (result: ModuleResult, keys: string[]): number | null => {
  for (const key of keys) {
    const value = parseTimestamp(result[key]);
    if (value !== null) return value;
  }
  return null;
};

/** Duration from the module's own reported start and end moments, e.g. nask opdracht 2. */
function getReportedTimestampDuration(result: ModuleResult): ModuleDuration | null {
  const start = firstTimestamp(result, START_KEYS);
  if (start === null) return null;
  const end = firstTimestamp(result, END_KEYS);
  if (end === null) return null;
  const seconds = (end - start) / 1000;
  if (!Number.isFinite(seconds) || seconds <= 0 || seconds > MAX_REASONABLE_SECONDS) return null;
  return { seconds, source: 'module-timestamps' };
}

/** Only explicit duration fields: per-question averages are not total time. */
export function getModuleDuration(result: ModuleResult): ModuleDuration | null {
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
  const reported = getReportedTimestampDuration(result);
  if (reported !== null) return reported;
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

export const MODULE_DURATION_SOURCE_LABELS: Record<ModuleDurationSource, string> = {
  module: 'Duur opgegeven door de module',
  'module-timestamps': 'Berekend uit de start- en eindtijd die de module zelf stuurt',
  'since-open': 'Gemeten vanaf openen module, inclusief pauzes',
};

export function addMeasuredModuleDuration(result: ModuleResult, elapsedSeconds: number | null): ModuleResult {
  if (getModuleDuration(result) !== null || elapsedSeconds === null || !Number.isFinite(elapsedSeconds) || elapsedSeconds < 0) return result;
  return { ...result, moduleElapsedSeconds: elapsedSeconds };
}
