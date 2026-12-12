import { describe, expect, test } from 'bun:test';
import { resolveSiteText, siteTexts } from '../src/lib/site-texts';

describe('website text overrides', () => {
  test('an administrator override replaces the default copy', () => {
    expect(resolveSiteText({ 'site.index.4': 'Begin rekenonderzoek' }, 'site.index.4', 'Start rekentest')).toBe('Begin rekenonderzoek');
  });
  test('an intentionally empty text stays empty', () => {
    expect(resolveSiteText({ 'site.index.3': '' }, 'site.index.3', 'Kies je niveau en start direct.')).toBe('');
  });
  test('unchanged texts retain their supplied default', () => {
    expect(resolveSiteText({}, 'site.index.4', 'Start rekentest')).toBe('Start rekentest');
  });
  test('editable keys are unique and do not include HTML test questions', () => {
    expect(new Set(siteTexts.map(item => item.key)).size).toBe(siteTexts.length);
    expect(siteTexts.every(item => item.key.startsWith('site.'))).toBe(true);
  });
});
