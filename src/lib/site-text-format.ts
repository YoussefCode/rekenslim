export type TextFormat = 'bold' | 'italic' | 'list' | 'paragraph' | 'heading';

/** Stored as plain text, never HTML; the renderer supports only this small formatting vocabulary. */
export function applyTextFormat(value: string, start: number, end: number, format: TextFormat) {
  const selection = value.slice(start, end);
  const before = value.slice(0, start);
  const after = value.slice(end);
  let inserted: string;
  if (format === 'bold') inserted = `**${selection || 'vetgedrukte tekst'}**`;
  else if (format === 'italic') inserted = `*${selection || 'cursieve tekst'}*`;
  else if (format === 'paragraph') inserted = `\n\n${selection}`;
  else {
    const prefix = before && !before.endsWith('\n') ? '\n' : '';
    const suffix = after && !after.startsWith('\n') ? '\n' : '';
    inserted = prefix + (format === 'heading' ? `## ${selection || 'Tussenkop'}` : (selection || 'Eerste punt\nTweede punt').split('\n').map(line => `- ${line}`).join('\n')) + suffix;
  }
  return { value: before + inserted + after, caret: start + inserted.length };
}

export function parseTextBlocks(value: string): Array<{ kind: 'paragraph' | 'list' | 'heading'; lines: string[] }> {
  const blocks: Array<{ kind: 'paragraph' | 'list' | 'heading'; lines: string[] }> = [];
  for (const line of value.replace(/\r\n?/g, '\n').split('\n')) {
    if (!line.trim()) { blocks.push({ kind: 'paragraph', lines: [] }); continue; }
    const kind = /^-\s+/.test(line) ? 'list' : /^##\s+/.test(line) ? 'heading' : 'paragraph';
    const clean = kind === 'paragraph' ? line : line.replace(kind === 'list' ? /^-\s+/ : /^##\s+/, '');
    const last = blocks[blocks.length - 1];
    if (last?.kind === kind && last.lines.length && kind !== 'heading') last.lines.push(clean);
    else blocks.push({ kind, lines: [clean] });
  }
  return blocks.filter(block => block.lines.length);
}

/** For places that only accept plain text (messages, placeholders, titles): formatting markers never show literally. */
export function toPlainSiteText(value: string) {
  return value.replace(/\r\n?/g, '\n').split('\n').map(line => line.replace(/^##\s+/, '').replace(/^-\s+/, '• ')).join('\n')
    .replace(/\*\*([^*\n]+)\*\*/g, '$1').replace(/\*([^*\n]+)\*/g, '$1').replace(/\*\*/g, '').replace(/\n{3,}/g, '\n\n');
}
