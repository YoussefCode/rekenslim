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
  test('a module-reported start and end moment give the attempt duration', () => {
    const duration = getModuleDuration({
      gestartOp: '2026-12-10T11:48:13.058Z',
      bijgewerktOp: '2026-12-10T11:51:43.408Z',
    });
    expect(duration).toEqual({ seconds: 210.35, source: 'module-timestamps' });
    expect(formatModuleDuration(duration?.seconds)).toBe('3 min 30 sec');
  });
  test('a reported delivery moment wins over the last update moment', () => {
    expect(getModuleDuration({
      gestartOp: '2026-12-10T11:48:13.058Z',
      ingeleverdOp: '2026-12-10T11:51:43.408Z',
      bijgewerktOp: '2026-12-10T11:59:43.408Z',
    })).toEqual({ seconds: 210.35, source: 'module-timestamps' });
  });
  test('a start moment without an end moment is not a duration', () => {
    expect(getModuleDuration({ gestartOp: '2026-12-10T11:48:13.058Z', score: 8 })).toBeNull();
  });
  test('implausible or reversed module timestamps are rejected', () => {
    expect(getModuleDuration({ gestartOp: '2026-12-10T11:51:43.408Z', ingeleverdOp: '2026-12-10T11:48:13.058Z' })).toBeNull();
    expect(getModuleDuration({ gestartOp: '2026-12-01T09:00:00.000Z', ingeleverdOp: '2026-12-01T19:00:01.000Z' })).toBeNull();
  });
  test('a clock time without a date is never turned into a duration', () => {
    expect(getModuleDuration({ ontvangenTijd: '18:58:00', tijdstip: '2026-12-11T17:58:00.526Z' })).toBeNull();
  });
  test('measured opening time is only used when the module reports nothing itself', () => {
    expect(addMeasuredModuleDuration({ gestartOp: '2026-12-10T11:48:13.058Z', bijgewerktOp: '2026-12-10T11:51:43.408Z' }, 999))
      .toEqual({ gestartOp: '2026-12-10T11:48:13.058Z', bijgewerktOp: '2026-12-10T11:51:43.408Z' });
  });
});