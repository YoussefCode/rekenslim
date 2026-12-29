/** Normalizes the per-question entries that uploaded modules report in many different shapes. */
export type QuestionStatus = 'correct' | 'incorrect' | 'open';

export interface QuestionDetail {
  number: string;
  section: string | null;
  question: string | null;
  given: string | null;
  expected: string | null;
  status: QuestionStatus | null;
  seconds: number | null;
  tries: number | null;
}

type Raw = Record<string, unknown>;

/** Keep attempts separate and chronological; only explicit correct/wrong verdicts are plotted. */
export const getQuestionAttemptSeries = (results: { result_data: Record<string, unknown>; submitted_at: string }[]) => {
  const attempts = results.slice().sort((a, b) => new Date(a.submitted_at).getTime() - new Date(b.submitted_at).getTime());
  const attemptsByNumber = attempts.map(result => {
    const questions = new Map<string, QuestionDetail>();
    for (const row of getQuestionDetails(result.result_data)) {
      if (!questions.has(row.number)) questions.set(row.number, row);
    }
    return questions;
  });
  const numbers = [...new Set(attemptsByNumber.flatMap(rows => [...rows.keys()]))];
  const data = numbers.sort((a, b) => a.localeCompare(b, 'nl', { numeric: true })).map(number => {
    const values: Record<string, number | null> = {};
    const statuses = attemptsByNumber.map((rows, index) => {
      const status = rows.get(number)?.status ?? null;
      values[`attempt${index}`] = status === 'correct' ? 1 : status === 'incorrect' ? 0 : null;
      return status;
    });
    return { number, statuses, ...values };
  });
  return { attempts, data };
};

const EMPTY_ANSWERS = new Set(['', 'leeg', '(leeg)', '-', '—']);

/** Fraction parts in the modules' own wording, so no slash is ever introduced. */
const fractionParts = (value: Raw): string | null => {
  const part = (key: string) => (value[key] == null ? '' : String(value[key]).trim());
  const whole = part('heel');
  const top = part('teller');
  const bottom = part('noemer');
  if (!top && !bottom) return whole || null;
  const fraction = `${top || '?'} boven ${bottom || '?'}`;
  return whole ? `${whole} heel en ${fraction}` : fraction;
};

const toText = (value: unknown): string | null => {
  if (value == null || typeof value === 'boolean') return null;
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : null;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return EMPTY_ANSWERS.has(trimmed.toLowerCase()) ? null : trimmed;
  }
  if (Array.isArray(value)) {
    const parts = value.map(toText).filter((part): part is string => part !== null);
    return parts.length ? parts.join(', ') : null;
  }
  if (typeof value === 'object') {
    const record = value as Raw;
    if ('teller' in record || 'noemer' in record || 'heel' in record) return fractionParts(record);
    if ('x' in record && 'y' in record) return `(${record.x}, ${record.y})`;
    return null;
  }
  return null;
};

const firstText = (raw: Raw, keys: string[]): string | null => {
  for (const key of keys) {
    const text = toText(raw[key]);
    if (text !== null) return text;
  }
  return null;
};

const firstNumber = (raw: Raw, keys: string[]): number | null => {
  for (const key of keys) {
    const value = raw[key];
    if (value == null || value === '' || typeof value === 'boolean') continue;
    const number = Number(value);
    if (Number.isFinite(number) && number >= 0) return number;
  }
  return null;
};

const isQuestionNumber = (value: unknown): boolean =>
  typeof value === 'number' || (typeof value === 'string' && /^\d+$/.test(value.trim()));

function getStatus(raw: Raw): QuestionStatus | null {
  const status = typeof raw.status === 'string' ? raw.status.trim().toUpperCase() : '';
  if (status === 'OPEN' || status === 'ONVOLTOOID') return 'open';
  if (raw.gemaakt === false || raw.attempted === false) return 'open';
  for (const key of ['correct', 'isCorrect', 'goed', 'juist']) {
    if (typeof raw[key] === 'boolean') return raw[key] ? 'correct' : 'incorrect';
  }
  if (status.startsWith('G')) return 'correct';
  if (status.startsWith('F')) return 'incorrect';
  return null;
}

function getSeconds(raw: Raw): number | null {
  const seconds = firstNumber(raw, ['tijdSec', 'time', 'tijd_sec', 'reactietijdSec']);
  if (seconds !== null) return seconds;
  const milliseconds = firstNumber(raw, ['rtMs', 'tijdMs', 'reactietijdMs']);
  return milliseconds === null ? null : milliseconds / 1000;
}

export function getQuestionDetails(result: Record<string, unknown> | null | undefined): QuestionDetail[] {
  // Some modules send two lists instead of details. Preserve their verdicts;
  // only explicit blanks are unmade, never infer correctness from answer text.
  const separate = ['goedBeantwoordeVragen', 'foutBeantwoordeVragen'].flatMap((key) => {
    const entries = result?.[key];
    return Array.isArray(entries) ? entries.filter((entry) => entry && typeof entry === 'object').map((entry) => {
      const given = toText(entry.ingevuldAntwoord);
      const blankCells = typeof given === 'string' && /^\s*(?:[^:,]+:\s*[-—]\s*,?\s*)+$/.test(given);
      return { ...entry, correct: key === 'goedBeantwoordeVragen', gemaakt: key === 'goedBeantwoordeVragen' || (given !== null && !blankCells) };
    }) : [];
  });
  const details = Array.isArray(result?.details) && result.details.length ? result.details
    : Array.isArray(result?.vragen) && result.vragen.length ? result.vragen : separate;
  if (!Array.isArray(details)) return [];
  return details.flatMap((entry, index): QuestionDetail[] => {
    const fallbackNumber = String(index + 1);
    if (typeof entry === 'boolean') {
      return [{ number: fallbackNumber, section: null, question: null, given: null, expected: null, status: entry ? 'correct' : 'incorrect', seconds: null, tries: null }];
    }
    if (!entry || typeof entry !== 'object') return [];
    const raw = entry as Raw;
    const status = getStatus(raw);
    const numberKey = ['nr', 'vraagNr', 'vraagId', 'vraag'].find((key) => isQuestionNumber(raw[key]));
    const seconds = status === 'open' ? null : getSeconds(raw);
    return [{
      number: numberKey ? String(raw[numberKey]).trim() : fallbackNumber,
      section: firstText(raw, ['onderdeel', 'hoofdstuk', 'thema', 'domein', 'domain']),
      question: firstText(raw, ['opdracht', 'opgave', ...(isQuestionNumber(raw.vraag) ? [] : ['vraag']), 'tekst', 'titel', 'formule']),
      given: status === 'open' ? null : firstText(raw, ['ingevoerd', 'ingevuld', 'ingevuldAntwoord', 'leerlingAntwoord', 'gegevenAntwoord', 'gegeven', 'leerlingActie']),
      expected: firstText(raw, ['juistAntwoord', 'correctAnswer', ...(typeof raw.juist === 'boolean' ? [] : ['juist'])]),
      status,
      seconds: seconds !== null && seconds > 0 ? seconds : null,
      tries: status === 'open' ? null : firstNumber(raw, ['pogingenOpVraag', 'poging', 'pogingenFout']),
    }];
  }).sort((a, b) => a.number.localeCompare(b.number, 'nl', { numeric: true }));
}

export const QUESTION_STATUS_LABELS: Record<QuestionStatus, string> = {
  correct: 'Goed',
  incorrect: 'Fout',
  open: 'Niet gemaakt',
};
