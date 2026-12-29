import React, { useMemo } from 'react';
import { combineQuestionResults } from '@/lib/question-details';

const categories = [
  { key: 'correct', label: 'Goed', color: 'bg-success text-white' },
  { key: 'incorrect', label: 'Fout', color: 'bg-destructive text-white' },
  { key: 'open', label: 'Niet gemaakt', color: 'bg-muted-foreground/40 text-foreground' },
  { key: 'unknown', label: 'Niet bekend', color: 'bg-muted text-muted-foreground' },
] as const;

const CombinedQuestionChart: React.FC<{ results: { result_data: Record<string, unknown> }[] }> = ({ results }) => {
  const rows = useMemo(() => combineQuestionResults(results.map(result => result.result_data)), [results]);
  const hasUnknown = rows.some(row => row.unknown > 0);
  const visibleCategories = categories.filter(category => category.key !== 'unknown' || hasUnknown);

  return (
    <section aria-label="Alle pogingen per vraag" className="rounded-lg border bg-background/70 p-3 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <h3 className="text-sm font-semibold">Alle pogingen per vraag</h3>
        <span className="text-xs text-muted-foreground">{results.length} {results.length === 1 ? 'poging' : 'pogingen'} gecombineerd</span>
      </div>
      <p className="text-xs text-muted-foreground">Elke staaf telt hoe vaak deze vraag goed, fout of niet gemaakt is. De getallen zijn aantallen pogingen.</p>
      {rows.length === 0 ? <p className="text-xs text-muted-foreground">Deze resultaten bevatten geen vraagdetails om te combineren.</p> : <>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {visibleCategories.map(category => <span key={category.key} className="inline-flex items-center gap-1.5"><span aria-hidden="true" className={`h-2.5 w-2.5 rounded-sm ${category.color}`} />{category.label}</span>)}
        </div>
        <div className="max-h-80 overflow-y-auto pr-1 space-y-2" role="list" aria-label="Gecombineerde vraagresultaten">
          {rows.map(row => <div key={row.number} role="listitem" aria-label={`Vraag ${row.number}: ${row.correct} goed, ${row.incorrect} fout, ${row.open} niet gemaakt${hasUnknown ? `, ${row.unknown} niet bekend` : ''}`} className="flex items-center gap-2 text-xs">
            <span className="w-14 shrink-0 font-medium">Vraag {row.number}</span>
            <div className="flex h-7 flex-1 overflow-hidden rounded-md bg-muted" aria-hidden="true">
              {visibleCategories.filter(category => row[category.key] > 0).map(category => <span key={category.key} title={`${category.label}: ${row[category.key]}`} style={{ width: `${row[category.key] / row.total * 100}%` }} className={`flex items-center justify-center font-semibold tabular-nums ${category.color}`}>{row[category.key]}</span>)}
            </div>
          </div>)}
        </div>
        {hasUnknown && <p className="text-xs text-muted-foreground">Niet bekend: de beoordeling of de vraagdetails ontbreken in die poging. Dit telt niet als fout of niet gemaakt.</p>}
      </>}
    </section>
  );
};

export default CombinedQuestionChart;