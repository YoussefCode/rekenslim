import { Fragment } from 'react';
import { parseTextBlocks } from '@/lib/site-text-format';

function inline(value: string) {
  return value.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g).map((part, index) => part.startsWith('**') && part.endsWith('**') ? <strong key={index}>{part.slice(2, -2)}</strong> : part.startsWith('*') && part.endsWith('*') && part.length > 2 ? <em key={index}>{part.slice(1, -1)}</em> : <Fragment key={index}>{part.replace(/\*\*/g, '')}</Fragment>);
}

/** A short label before a colon ("Doelen: ...") reads as the item's title, consistently for every item. */
function listLine(line: string) {
  const match = line.match(/^([^:*]{2,24}):\s+(.+)$/);
  return match ? <><span className="site-text-term">{match[1]}</span> {inline(match[2].charAt(0).toUpperCase() + match[2].slice(1))}</> : inline(line);
}

/** Phrasing elements remain valid inside existing headings, paragraphs and buttons. No HTML injection. */
export default function FormattedSiteText({ value }: { value: string }) {
  const blocks = parseTextBlocks(value);
  if (blocks.length === 1 && blocks[0].kind === 'paragraph' && blocks[0].lines.length === 1) return <span className="site-text-paragraph">{inline(value)}</span>;
  return <span className="site-formatted-text break-words">{blocks.map((block, index) => <span key={index} className={`site-text-${block.kind} block ${index ? 'mt-3' : ''} `} role={block.kind === 'list' ? 'list' : undefined}>
    {block.lines.map((line, i) => block.kind === 'list' ? <span key={i} role="listitem" className="site-text-list-item flex gap-2 text-left mt-1"><span aria-hidden="true" className="site-text-marker shrink-0">•</span><span>{listLine(line)}</span></span> : <Fragment key={i}>{i > 0 && <br />}{inline(line)}</Fragment>)}
  </span>)}</span>;
}
