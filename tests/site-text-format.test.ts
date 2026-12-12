import { describe, expect, test } from 'bun:test';
import { applyTextFormat, parseTextBlocks } from '../src/lib/site-text-format';
describe('website text formatting', () => {
  test('bold and italic wrap only selected text without changing adjacent words', () => {
    expect(applyTextFormat('Een sterke start', 4, 10, 'bold').value).toBe('Een **sterke** start');
    expect(applyTextFormat('Een sterke start', 4, 10, 'italic').value).toBe('Een *sterke* start');
  });
  test('paragraph insertion separates text into readable paragraphs', () => {
    const result = applyTextFormat('Eerste.Tweede.', 7, 7, 'paragraph');
    expect(parseTextBlocks(result.value)).toEqual([{ kind: 'paragraph', lines: ['Eerste.'] }, { kind: 'paragraph', lines: ['Tweede.'] }]);
  });
  test('selected lines become individual list items', () => {
    const result = applyTextFormat('Inzicht\nAdvies', 0, 14, 'list');
    expect(parseTextBlocks(result.value)).toEqual([{ kind: 'list', lines: ['Inzicht', 'Advies'] }]);
  });
  test('a subheading is distinct from the following paragraph', () => {
    expect(parseTextBlocks('## Wat levert het op?\nDuidelijk inzicht.')).toEqual([{ kind: 'heading', lines: ['Wat levert het op?'] }, { kind: 'paragraph', lines: ['Duidelijk inzicht.'] }]);
  });
  test('unformatted copy and HTML remain literal text rather than HTML instructions', () => {
    expect(parseTextBlocks('<img src=x onerror=alert(1)>')).toEqual([{ kind: 'paragraph', lines: ['<img src=x onerror=alert(1)>'] }]);
    expect(parseTextBlocks('Kies je niveau.')).toEqual([{ kind: 'paragraph', lines: ['Kies je niveau.'] }]);
  });
});

import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import FormattedSiteText from '../src/components/FormattedSiteText';

test('unpaired bold markers never appear as literal asterisks', () => {
  const html = renderToStaticMarkup(createElement(FormattedSiteText, { value: '**Na het vooronderzoek volgt een plan.\nHierin leggen we **dit** vast.' }));
  expect(html).not.toContain('**');
  expect(html).toContain('<strong>dit</strong>');
});

import { toPlainSiteText } from '../src/lib/site-text-format';
test('plain-text places such as messages never show formatting markers', () => {
  expect(toPlainSiteText('## Let op\n**Account** bestaat *al*.\n- Ga naar Inloggen')).toBe('Let op\nAccount bestaat al.\n• Ga naar Inloggen');
  expect(toPlainSiteText('**Losse vette start')).toBe('Losse vette start');
});
