import { Clock } from 'lucide-react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatModuleDuration, getModuleDuration, MODULE_DURATION_SOURCE_LABELS } from '@/lib/module-duration';

interface TimedResult {
  id: string;
  submitted_at: string;
  result_data: Record<string, unknown>;
}

export default function ModuleDurationChart({ results }: { results: TimedResult[] }) {
  const attempts = [...results]
    .sort((a, b) => new Date(a.submitted_at).getTime() - new Date(b.submitted_at).getTime())
    .map((result, index) => {
      const duration = getModuleDuration(result.result_data);
      return { ...result, poging: index + 1, seconds: duration?.seconds ?? null, source: duration?.source };
    });
  const hasTimes = attempts.some((attempt) => attempt.seconds !== null);

  return <section aria-label="Tijd per poging" className="rounded-md border bg-muted/20 p-3 space-y-3">
    <h3 className="flex items-center gap-2 text-sm font-semibold"><Clock className="h-4 w-4 text-primary" />Tijd per poging</h3>
    {hasTimes ? <div className="h-44 w-full" aria-label="Grafiek van de tijdsduur per poging">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={attempts} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="poging" allowDecimals={false} tick={{ fontSize: 12 }} />
          <YAxis domain={[0, 'auto']} tick={{ fontSize: 12 }} tickFormatter={(seconds) => `${Math.round(Number(seconds) / 60 * 10) / 10} min`} />
          <Tooltip labelFormatter={(attempt) => `Poging ${attempt}`} formatter={(seconds) => [formatModuleDuration(Number(seconds)), 'Duur']} />
          <Line type="linear" dataKey="seconds" name="Duur" stroke="hsl(var(--primary))" strokeWidth={2} isAnimationActive={false} connectNulls={false} dot={{ r: 3 }} activeDot={{ r: 5 }} />
        </LineChart>
      </ResponsiveContainer>
    </div> : <p className="text-xs text-muted-foreground">Voor deze eerdere pogingen is geen tijd opgeslagen.</p>}
    <div className="max-h-48 overflow-y-auto">
      <table className="w-full text-left text-xs">
        <caption className="sr-only">Duur van iedere modulepoging</caption>
        <thead><tr className="border-b"><th className="py-2 pr-2">Poging</th><th className="py-2 pr-2">Datum</th><th className="py-2">Duur</th></tr></thead>
        <tbody>{attempts.map((attempt) => <tr key={attempt.id} className="border-b last:border-0">
          <td className="py-2 pr-2 align-top">{attempt.poging}</td>
          <td className="py-2 pr-2 align-top text-muted-foreground">{new Date(attempt.submitted_at).toLocaleString('nl-NL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</td>
          <td className="py-2 align-top font-medium">{formatModuleDuration(attempt.seconds)}{attempt.source && attempt.source !== 'module' && <span className="block font-normal text-muted-foreground">{MODULE_DURATION_SOURCE_LABELS[attempt.source]}</span>}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <p className="text-[11px] text-muted-foreground">Module-tijd indien beschikbaar. ‘Gemeten vanaf openen module’ bevat ook eventuele pauzes; ‘Berekend uit de start- en eindtijd’ komt uit de module zelf. Ontbrekende tijden worden niet geschat.</p>
  </section>;
}