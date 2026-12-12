import { describe, expect, test } from 'bun:test';
import { gradeHtmlTest, testQuestions, type TestKind } from './grade-html-test';
const answers = (kind: TestKind) => testQuestions[kind].map(q => ({ id: q.nr ?? q.id, val: '', userAnswer: '' }));
describe('Replacement HTML tests', () => {
  for (const kind of ['1f', '2f', 'dyscalculie'] as TestKind[]) {
    test(`${kind} grades the 30 questions in the supplied file`, () => {
      const input = testQuestions[kind].map(q => {
        const e = q.expected ?? q.answerNum;
        return { id: q.nr ?? q.id, ...(typeof e === 'object' ? { w: String(e.whole), n: String(e.num), d: String(e.den) } : { val: String(e), userAnswer: String(e) }) };
      });
      const result = gradeHtmlTest(kind, input);
      expect(result.total).toBe(30);
      expect(result.score).toBe(30);
      expect(result.percentage).toBe(100);
    });
    test(`${kind} does not trust uploaded correctness or client scores`, () => {
      const input = answers(kind).map(a => ({ ...a, goed: true, isCorrect: true }));
      expect(gradeHtmlTest(kind, input).score).toBe(0);
    });
  }
  test('1F first question is 460 + 285 = 745', () => {
    const input = answers('1f'); input[0].val = '745';
    expect(gradeHtmlTest('1f', input).score).toBe(1);
    input[0].val = '744'; expect(gradeHtmlTest('1f', input).score).toBe(0);
  });
  test('2F question 17 accepts both 8.775 and rounded 8.78', () => {
    const input = answers('2f');
    for (const value of ['8,775', '8,78']) { input[16].val = value; expect(gradeHtmlTest('2f', input).score).toBe(1); }
    input[16].val = '8,79'; expect(gradeHtmlTest('2f', input).score).toBe(0);
  });
  test('dyscalculia first question accepts 7 ladybugs with units', () => {
    const input = answers('dyscalculie'); input[0].userAnswer = '7 lieveheersbeestjes';
    expect(gradeHtmlTest('dyscalculie', input).score).toBe(1);
  });
  test('duplicate question IDs cannot replace unanswered questions', () => {
    const input = answers('1f'); input[1].id = 1;
    expect(() => gradeHtmlTest('1f', input)).toThrow();
  });
});
