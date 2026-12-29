import React, { useMemo, useState } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getQuestionAttemptSeries, QUESTION_STATUS_LABELS } from '@/lib/question-details';

const attemptColor = (index: number) => index === 0 ? 'hsl(var(--primary))' : index === 1 ? 'hsl(var(--card-accent))' : `hsl(${(index * 137.508 + 65) % 360} 62% 43%)`;
const attemptDate = (date: string) => {
  const value = new Date(date);
  return Number.isNaN(value.getTime()) ? 'Datum onbekend' : new Intl.DateTimeFormat('nl-NL', { dateStyle: 'short', timeStyle: 'short' }).format(value);
};

const CombinedQuestionChart: React.FC<{ results: { result_data: Record<string, unknown>; submitted_at: string }[] }> = ({ results }) => {
  const { attempts, data } = useMemo(() => getQuestionAttemptSeries(results), [results]);
  const [hidden, setHidden] = useState<Set<number>>(new Set());
  const hasGaps = data.some(row => row.statuses.some(status => status === 'open' || status === null));
  const questionTooltip = ({ active, label }: { active?: boolean; label?: string | number }) => {
    if (!active) return null;
    const row = data.find(entry => entry.number === String(label));
    if (!row) return null;
    return <div className="rounded-md border bg-popover p-3 text-xs shadow-md text-popover-foreground">
      <p className="font-semibold mb-2">Vraag {row.number}</p>
      {attempts.map((attempt, index) => hidden.has(index) ? null : <p key={index} style={{ color: attemptColor(index) }}>Poging {index + 1}: {row.statuses[index] ? QUESTION_STATUS_LABELS[row.statuses[index]] : 'Niet bekend'}</p>)}
    </div>;
  };

  return <section aria-label="Pogingen per vraag" className="rounded-lg border bg-background/70 p-3 space-y-2">
    <div className="flex flex-wrap items-center justify-between gap-1">
      <h3 className="text-sm font-semibold">Pogingen per vraag</h3>
      <span className="text-xs text-muted-foreground">{attempts.length} {attempts.length === 1 ? 'poging' : 'pogingen'} · 1 = goed, 0 = fout</span>
    </div>
    {data.length === 0 ? <p className="text-xs text-muted-foreground">Deze resultaten bevatten geen vraagdetails voor de lijngrafiek.</p> : <>
      <div className="h-52 w-full" aria-label="Lijngrafiek met vragen op de horizontale as">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 12, right: 10, left: 0, bottom: 18 }} accessibilityLayer>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="number" interval="preserveStartEnd" minTickGap={10} tick={{ fontSize: 10 }} label={{ value: 'Vraag', position: 'insideBottom', offset: -12, fontSize: 11 }} />
            <YAxis domain={[0, 1]} ticks={[0, 1]} allowDecimals={false} width={24} tick={{ fontSize: 11 }} />
            <Tooltip content={questionTooltip} />
            {attempts.map((attempt, index) => <Line key={`${attempt.submitted_at}-${index}`} hide={hidden.has(index)} type="linear" dataKey={`attempt${index}`} name={`Poging ${index + 1}`} stroke={attemptColor(index)} strokeWidth={2} strokeDasharray={index % 3 === 1 ? '6 3' : index % 3 === 2 ? '2 3' : undefined} dot={{ r: 2.5 }} activeDot={{ r: 5 }} connectNulls={false} isAnimationActive={false} />)}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1" aria-label="Legenda van de pogingen">
        {attempts.map((attempt, index) => <button key={index} type="button" aria-pressed={!hidden.has(index)} title={`Poging ${index + 1} · ${attemptDate(attempt.submitted_at)} · Klik om deze lijn te tonen of verbergen`} onClick={() => setHidden(previous => { const next = new Set(previous); if (next.has(index)) next.delete(index); else next.add(index); return next; })} className={`site-no-hover inline-flex items-center gap-1.5 rounded px-1 py-0.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${hidden.has(index) ? 'opacity-40' : ''}`}>
          <span aria-hidden="true" className="h-0.5 w-4" style={{ backgroundColor: attemptColor(index) }} />Poging {index + 1}
        </button>)}
      </div>
      <p className="text-[11px] text-muted-foreground">Poging 1 is de oudste. Klik op een poging om de lijn te tonen of verbergen.{hasGaps && ' Niet gemaakt of niet bekend: geen punt; de lijn wordt daar onderbroken.'}</p>
    </>}
  </section>;
};

export default CombinedQuestionChart;