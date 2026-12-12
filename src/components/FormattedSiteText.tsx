import { Fragment } from 'react';
import { parseTextBlocks } from '@/lib/site-text-format';

function inline(value: string) {
  return value.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g).map((part, index) => part.startsWith('**') && part.endsWith('**') ? <strong key={index}>{part.slice(2, -2)}</strong> : part.startsWith('*') && part.endsWith('*') && part.length > 2 ? <em key={index}>{part.slice(1, -1)}</em> : <Fragment key={index}>{part}</Fragment>);
}

/** Phrasing elements remain valid inside existing headings, paragraphs and buttons. No HTML injection. */
export default function FormattedSiteText({ value }: { value: string }) {
  const blocks = parseTextBlocks(value);
  if (blocks.length === 1 && blocks[0].kind === 'paragraph' && blocks[0].lines.length === 1) return <>{inline(value)}</>;
  return <span className="break-words">{blocks.map((block, index) => <span key={index} className={`block ${index ? 'mt-3' : ''} ${block.kind === 'heading' ? 'font-semibold' : ''}`} role={block.kind === 'list' ? 'list' : undefined}>
    {block.lines.map((line, i) => block.kind === 'list' ? <span key={i} role="listitem" className="flex gap-2 text-left mt-1"><span aria-hidden="true" className="shrink-0">•</span><span>{inline(line)}</span></span> : <Fragment key={i}>{i > 0 && <br />}{inline(line)}</Fragment>)}
  </span>)}</span>;
}
