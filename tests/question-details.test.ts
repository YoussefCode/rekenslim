import { describe, expect, test } from 'bun:test';
import { getQuestionDetails, getQuestionAttemptSeries } from '../src/lib/question-details';

describe('per-question breakdown of module results', () => {
  test('lines keep each attempt separate, chronological, with correct=1 and wrong=0', () => {
    const results = [
      { submitted_at: '2026-12-29T19:00:00Z', result_data: { details: [{ nr: 2, status: 'goed' }, { nr: 1, status: 'fout' }] } },
      { submitted_at: '2026-12-29T18:00:00Z', result_data: { details: [{ nr: 1, status: 'goed' }, { nr: 2, status: 'fout' }] } },
    ];
    const chart = getQuestionAttemptSeries(results);
    expect(chart.attempts[0].submitted_at).toBe('2026-12-29T18:00:00Z');
    expect(results[0].submitted_at).toBe('2026-12-29T19:00:00Z');
    expect(chart.data).toEqual([
      { number: '1', attempt0: 1, attempt1: 0, statuses: ['correct', 'incorrect'] },
      { number: '2', attempt0: 0, attempt1: 1, statuses: ['incorrect', 'correct'] },
    ]);
  });
  test('unmade and unknown are gaps, not wrong; all question numbers fit the same series', () => {
    const chart = getQuestionAttemptSeries([
      { submitted_at: '2026-12-29T18:00:00Z', result_data: { details: [{ nr: 10, status: 'open' }, { nr: 2, vraag: 'Onbekend' }, { nr: 1, status: 'goed' }, { nr: 1, status: 'goed' }] } },
      { submitted_at: '2026-12-29T19:00:00Z', result_data: { score: 2 } },
    ]);
    expect(chart.data).toEqual([
      { number: '1', attempt0: 1, attempt1: null, statuses: ['correct', null] },
      { number: '2', attempt0: null, attempt1: null, statuses: [null, null] },
      { number: '10', attempt0: null, attempt1: null, statuses: ['open', null] },
    ]);
    expect(getQuestionAttemptSeries([]).data).toEqual([]);
  });
  test('answered question shows given and expected answer, section and time', () => {
    const [row] = getQuestionDetails({ details: [{ nr: 10, onderdeel: 'Geheel getal × breuk', goed: true, ingevuld: '12', juistAntwoord: '12', rtMs: 121451 }] });
    expect(row).toEqual({ number: '10', section: 'Geheel getal × breuk', question: null, given: '12', expected: '12', status: 'correct', seconds: 121.451, tries: null });
  });
  test('a question the pupil did not make is open, not wrong', () => {
    const [row] = getQuestionDetails({ details: [{ nr: 21, gemaakt: false, goed: false, ingevoerd: '', juistAntwoord: 3500, pogingenOpVraag: 0 }] });
    expect(row.status).toBe('open');
    expect(row.given).toBeNull();
    expect(row.expected).toBe('3500');
    expect(row.tries).toBeNull();
  });
  test('status OPEN with "leeg" and a correct answer in "juist"', () => {
    const [row] = getQuestionDetails({ details: [{ vraag: 29, status: 'OPEN', gegeven: 'leeg', juist: 2, tijdSec: 0, opdracht: 'Hoe vaak past deze breuk?' }] });
    expect(row).toMatchObject({ number: '29', status: 'open', given: null, expected: '2', seconds: null, question: 'Hoe vaak past deze breuk?' });
  });
  test('status FOUT without a boolean flag counts as wrong', () => {
    const [row] = getQuestionDetails({ details: [{ vraag: 12, status: 'FOUT', gegeven: '70', juist: 66, tekst: 'Bereken de hoek.' }] });
    expect(row).toMatchObject({ status: 'incorrect', given: '70', expected: '66', question: 'Bereken de hoek.' });
  });
  test('fraction parts are written out without a slash', () => {
    const [row] = getQuestionDetails({ details: [{ nr: 2, gemaakt: true, goed: true, ingevoerd: { heel: '2', teller: '3', noemer: '4' } }] });
    expect(row.given).toBe('2 heel en 3 boven 4');
  });
  test('question text in "vraag" is the question and the position is the number', () => {
    const [row] = getQuestionDetails({ details: [{ correct: true, vraag: 'Wat is de spreidingsbreedte?', gegevenAntwoord: '16', domain: 'Statistiek' }] });
    expect(row).toMatchObject({ number: '1', question: 'Wat is de spreidingsbreedte?', given: '16', section: 'Statistiek', status: 'correct' });
  });
  test('plain true/false lists and missing details', () => {
    expect(getQuestionDetails({ details: [true, false] }).map((row) => row.status)).toEqual(['correct', 'incorrect']);
    expect(getQuestionDetails({ score: 3 })).toEqual([]);
  });
  test('separate good and wrong lists retain verdicts and sort by question number', () => {
    const rows = getQuestionDetails({ totaalGoed: 1, totaalVragen: 3, goedBeantwoordeVragen: [{ vraagId: 3, domein: 'Breuken', ingevuldAntwoord: '5', juistAntwoord: '5', rtMs: 2000 }], foutBeantwoordeVragen: [{ vraagId: 1, ingevuldAntwoord: '4', juistAntwoord: '7' }, { vraagId: 2, ingevuldAntwoord: '(leeg)', juistAntwoord: '3' }] });
    expect(rows.map(row => [row.number, row.status])).toEqual([['1', 'incorrect'], ['2', 'open'], ['3', 'correct']]);
    expect(rows[2]).toMatchObject({ section: 'Breuken', given: '5', expected: '5', seconds: 2 });
    expect(rows[1].given).toBeNull();
  });
  test('unfilled ratio-table cells are unmade but a partially filled answer is wrong', () => {
    const rows = getQuestionDetails({ foutBeantwoordeVragen: [{ vraagId: 1, ingevuldAntwoord: 'cel1: -, cel2: -, eind: -' }, { vraagId: 2, ingevuldAntwoord: 'cel1: 5, cel2: -, eind: -' }] });
    expect(rows.map(row => row.status)).toEqual(['open', 'incorrect']);
  });
  test('existing details take precedence over supplementary answer lists', () => {
    expect(getQuestionDetails({ details: [true], goedBeantwoordeVragen: [{ vraagId: 1, ingevuldAntwoord: '5' }] })).toHaveLength(1);
  });
  test('Abeds fraction modules send their question details in vragen, not details', () => {
    const rows = getQuestionDetails({ score: 0, totaal: 30, vragen: [{ vraag: 1, status: 'open', gegevenAntwoord: '—', juistAntwoord: '6/7', rtMs: 0 }, { vraag: 2, status: 'fout', gegevenAntwoord: '4', juistAntwoord: '2', rtMs: 1500 }] });
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ number: '1', status: 'open', given: null, expected: '6/7' });
    expect(rows[1]).toMatchObject({ number: '2', status: 'incorrect', given: '4', seconds: 1.5 });
  });
});
