import { useRef } from 'react';
import { Bold, Italic, List, Pilcrow, Heading } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { applyTextFormat, type TextFormat } from '@/lib/site-text-format';
import FormattedSiteText from './FormattedSiteText';

export default function SiteTextFormattingEditor({ id, value, onChange, disabled, rows = 5 }: { id: string; value: string; onChange: (value: string) => void; disabled?: boolean; rows?: number }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const format = (kind: TextFormat) => {
    const field = ref.current;
    const result = applyTextFormat(value, field?.selectionStart ?? value.length, field?.selectionEnd ?? value.length, kind);
    onChange(result.value);
    requestAnimationFrame(() => { field?.focus(); field?.setSelectionRange(result.caret, result.caret); });
  };
  return <div className="space-y-3">
    <div role="group" aria-label="Tekstopmaak" className="flex flex-wrap gap-1 rounded-md border bg-muted/30 p-1">
      {([{ kind: 'bold', label: 'Vet', icon: Bold }, { kind: 'italic', label: 'Cursief', icon: Italic }, { kind: 'heading', label: 'Tussenkop', icon: Heading }, { kind: 'list', label: 'Opsomming', icon: List }, { kind: 'paragraph', label: 'Alinea', icon: Pilcrow }] as const).map(({ kind, label, icon: Icon }) => <Button key={kind} type="button" variant="ghost" size="sm" disabled={disabled} onMouseDown={event => event.preventDefault()} onClick={() => format(kind)}><Icon className="h-4 w-4 mr-1" />{label}</Button>)}
    </div>
    <Textarea ref={ref} id={id} rows={rows} value={value} onChange={event => onChange(event.target.value)} disabled={disabled} className="min-h-32" />
    <p className="text-xs text-muted-foreground">Selecteer tekst en kies de opmaak. Enter maakt een nieuwe regel; een lege regel maakt een nieuwe alinea.</p>
    <details open className="rounded-lg border bg-background p-3">
      <summary className="cursor-pointer text-xs font-semibold text-muted-foreground">Voorbeeld van de opmaak</summary>
      <div role="region" aria-label="Voorbeeld van de opmaak" className="site-rich-copy mt-3 text-sm leading-relaxed text-foreground"><FormattedSiteText value={value} />{!value && <span className="text-muted-foreground">Je tekstvoorbeeld verschijnt hier.</span>}</div>
    </details>
  </div>;
}
