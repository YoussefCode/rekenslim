import { describe, expect, test } from 'bun:test';
import { addMeasuredModuleDuration, formatModuleDuration, getModuleDuration } from '../src/lib/module-duration';

describe('module attempt duration', () => {
  test('milliseconds display in minutes and seconds', () => {
    const duration = getModuleDuration({ duurMs: 197847 });
    expect(duration).toEqual({ seconds: 197.847, source: 'module' });
    expect(formatModuleDuration(duration?.seconds)).toBe('3 min 18 sec');
  });
  test('explicit seconds are supported', () => {
    expect(formatModuleDuration(getModuleDuration({ totaleTijdSec: '89' })?.seconds)).toBe('1 min 29 sec');
  });
  test('minutes are converted without losing seconds', () => {
    expect(formatModuleDuration(getModuleDuration({ tijdInMinuten: 2.5 })?.seconds)).toBe('2 min 30 sec');
  });
  test('missing time and timestamps are never invented durations', () => {
    expect(getModuleDuration({ tijd: '2026-12-01T09:31:13.764Z', gemReactietijdMs: 300 })).toBeNull();
    expect(formatModuleDuration(null)).toBe('Niet bekend');
  });
  test('invalid and negative times are excluded; zero remains valid', () => {
    expect(getModuleDuration({ duurMs: -1, totaleTijdSec: '', tijdInMinuten: Infinity })).toBeNull();
    expect(getModuleDuration({ duurMs: 0 })).toEqual({ seconds: 0, source: 'module' });
  });
  test('rounded minute boundaries do not show sixty seconds', () => {
    expect(formatModuleDuration(59.6)).toBe('1 min');
    expect(formatModuleDuration(3605)).toBe('60 min 5 sec');
  });
  test('new missing times are measured from opening, without modifying the original result', () => {
    const original = { score: 3 };
    const measured = addMeasuredModuleDuration(original, 125);
    expect(getModuleDuration(measured)).toEqual({ seconds: 125, source: 'since-open' });
    expect(original).toEqual({ score: 3 });
  });
  test('reported attempt time always wins over time since module opening', () => {
    expect(addMeasuredModuleDuration({ duurMs: 60000 }, 500)).toEqual({ duurMs: 60000 });
    expect(getModuleDuration({ duurMs: 60000, moduleElapsedSeconds: 500 })).toEqual({ seconds: 60, source: 'module' });
  });
});