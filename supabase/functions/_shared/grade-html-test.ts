import questions1f from './1f-questions.json' with { type: 'json' };
import questions2f from './2f-questions.json' with { type: 'json' };
import questionsDys from './dyscalculie-questions.json' with { type: 'json' };

export type TestKind = '1f' | '2f' | 'dyscalculie';
type RawAnswer = { id: number; val?: string; w?: string; n?: string; d?: string; userAnswer?: string; timeSec?: number };
type Question = { nr?: number; id?: number; domainLabel?: string; partLabel?: string; promptHTML?: string; prompt?: string; type?: string; expected?: number | { whole: number; num: number; den: number }; answerNum?: number; unit?: string };
export const testQuestions: Record<TestKind, Question[]> = { '1f': questions1f, '2f': questions2f, dyscalculie: questionsDys };
const clean = (value: unknown) => String(value ?? '').trim().replace(/,/g, '.');
function number(value: unknown): number | null {
  const text = clean(value).replace(/\s+/g, '');
  if (!text) return null;
  const parsed = Number(text);
  return Number.isFinite(parsed) ? parsed : null;
}
function fraction(w: unknown, n: unknown, d: unknown): number | null {
  if (!clean(w) && !clean(n) && !clean(d)) return null;
  const whole = clean(w) ? number(w) : 0;
  if (whole === null) return null;
  if (!clean(n) && !clean(d)) return whole;
  const numerator = number(n), denominator = number(d);
  if (numerator === null || denominator === null || denominator === 0) return null;
  return whole + (whole < 0 ? -1 : 1) * Math.abs(numerator / denominator);
}
function inputNumber(kind: TestKind, raw: string): number | null {
  if (kind === 'dyscalculie') {
    const text = clean(raw.toLowerCase().replace(/€|euro|lieveheersbeestjes|wagons|appels|vissen|bijen|paddenstoelen|bolletjes|stappen|groepjes|sterren|meter|tulpen|munten|knoppen|hoekpunten|cm²|cm|minuten|kaarsjes/g, '').replace(/[−–]/g, '-'));
    return /^[+-]?\d+(?:\.\d+)?$/.test(text) ? number(text) : null;
  }
  if (kind === '1f' && raw.includes('/')) {
    const match = clean(raw).match(/^(?:(-?\d+(?:\.\d+)?)\s+)?(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
    if (!match) return null;
    if (match[1]) return fraction(match[1], match[2], match[3]);
    const denominator = number(match[3]);
    return denominator ? Number(match[2]) / denominator : null;
  }
  return number(raw);
}
export function gradeHtmlTest(kind: TestKind, rawAnswers: RawAnswer[]) {
  if (!Object.hasOwn(testQuestions, kind)) throw new Error('Onbekende test');
  const questions = testQuestions[kind];
  if (!Array.isArray(rawAnswers) || rawAnswers.length !== questions.length || new Set(rawAnswers.map(a => a.id)).size !== questions.length) throw new Error('Onvolledige antwoorden');
  const domainResults: Record<string, { correct: number; total: number }> = {};
  const details = questions.map(q => {
    const id = q.nr ?? q.id;
    const raw = rawAnswers.find(a => a.id === id);
    if (!raw) throw new Error('Antwoord ontbreekt');
    const expected = q.expected ?? q.answerNum;
    const isFraction = typeof expected === 'object';
    const correctValue = isFraction ? fraction(expected.whole, expected.num, expected.den) : expected;
    const submittedText = String((kind === 'dyscalculie' ? raw.userAnswer : raw.val) ?? '');
    const submittedValue = isFraction ? fraction(raw.w, raw.n, raw.d) : inputNumber(kind, submittedText);
    const tolerance = kind === '2f' && id === 17 ? 0.006 : isFraction || kind === 'dyscalculie' ? 1e-6 : 1e-4;
    const isCorrect = submittedValue !== null && typeof correctValue === 'number' && Math.abs(submittedValue - correctValue) < tolerance;
    const domain = q.domainLabel ?? q.partLabel ?? 'Algemeen';
    domainResults[domain] ??= { correct: 0, total: 0 };
    domainResults[domain].total++;
    if (isCorrect) domainResults[domain].correct++;
    return { id, domain, question: (q.promptHTML ?? q.prompt ?? '').replace(/<[^>]*>/g, ''), answer: isFraction ? [raw.w, `${raw.n || '?'} boven ${raw.d || '?'}`].filter(Boolean).join(' ') : submittedText || 'Geen antwoord', expected: isFraction ? `${expected.whole || ''} ${expected.num} boven ${expected.den}`.trim() : String(expected), isCorrect };
  });
  const score = details.filter(d => d.isCorrect).length;
  return { score, total: questions.length, percentage: Math.round(score / questions.length * 100), domainResults, details };
}
