import { describe, expect, test } from 'bun:test';
import { canEditWebsiteText } from '../src/lib/website-text-permissions';

describe('website editing access', () => {
  test('only a signed-in verified administrator can edit', () => {
    expect(canEditWebsiteText('admin-user', true)).toBe(true);
  });
  test('visitors cannot edit even with a stale administrator result', () => {
    expect(canEditWebsiteText(undefined, true)).toBe(false);
  });
  test('students and unchecked users cannot edit', () => {
    expect(canEditWebsiteText('student-user', false)).toBe(false);
    expect(canEditWebsiteText('user', undefined)).toBe(false);
    expect(canEditWebsiteText('user', 'true')).toBe(false);
  });
});