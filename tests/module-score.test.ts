import { expect, test } from 'bun:test';
import { getModuleScore } from '../src/lib/module-score';

test('the first Rekentest F2 result shape is 27 out of 30, not raw data', () => {
  expect(getModuleScore({ totaalGoed: 27, totaalVragen: 30, percentage: 90 })).toEqual({ score: 27, total: 30, percentage: 90 });
});
test('vragen can contain answer objects; totaal is the count in that module', () => {
  expect(getModuleScore({ score: 0, totaal: 30, vragen: [{ vraag: 1, status: 'open' }] })).toEqual({ score: 0, total: 30, percentage: 0 });
  expect(getModuleScore({ totaal: 30, vragen: [{ vraag: 1 }] })).toEqual({ score: null, total: 30, percentage: null });
});
test('objects, arrays, booleans and empty strings are never rendered as a numeric score', () => {
  expect(getModuleScore({ score: {}, total: [], percentage: { value: 90 } })).toEqual({ score: null, total: null, percentage: null });
  expect(getModuleScore({ score: true, total: '', percentage: false })).toEqual({ score: null, total: null, percentage: null });
});
test('historical numeric counts and numeric strings remain supported', () => {
  expect(getModuleScore({ totaal: 4, vragen: 5 })).toEqual({ score: 4, total: 5, percentage: 80 });
  expect(getModuleScore({ score: '3', total: '4' })).toEqual({ score: 3, total: 4, percentage: 75 });
});