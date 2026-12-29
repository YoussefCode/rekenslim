import React, { useMemo, useState } from "react";
import { CheckCircle, ChevronDown, ChevronUp, ListChecks, MinusCircle, XCircle } from "lucide-react";
import { formatModuleDuration } from "@/lib/module-duration";
import { getQuestionDetails, summarizeQuestionDetails, QUESTION_STATUS_LABELS, type QuestionStatus } from "@/lib/question-details";

/** Shows "3/4" from a module as a stacked fraction, built from React elements only. */
const AnswerText: React.FC<{ text: string | null }> = ({ text }) => {
  if (!text) return <span className="text-muted-foreground">–</span>;
  const parts = text.split(/(\d+(?:\/|\s+boven\s+)\d+)/g);
  return (
    <span className="fraction-container break-words">
      {parts.map((part, index) => {
        const match = /^(\d+)(?:\/|\s+boven\s+)(\d+)$/.exec(part);
        if (!match) return <React.Fragment key={index}>{part}</React.Fragment>;
        return (
          <span key={index} className="fraction">
            <span className="numerator">{match[1]}</span>
            <span className="denominator">{match[2]}</span>
          </span>
        );
      })}
    </span>
  );
};

const StatusBadge: React.FC<{ status: QuestionStatus | null }> = ({ status }) => {
  if (!status) return <span className="text-muted-foreground">–</span>;
  const Icon = status === "correct" ? CheckCircle : status === "incorrect" ? XCircle : MinusCircle;
  const color = status === "correct" ? "text-green-700" : status === "incorrect" ? "text-red-700" : "text-muted-foreground";
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap font-medium ${color}`}>
      <Icon className="h-3.5 w-3.5" />
      {QUESTION_STATUS_LABELS[status]}
    </span>
  );
};

const QuestionBreakdown: React.FC<{ resultData: Record<string, unknown> }> = ({ resultData }) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const rows = useMemo(() => getQuestionDetails(resultData), [resultData]);
  if (rows.length === 0) return null;

  const hasQuestion = rows.some((row) => row.question || row.section);
  const hasGiven = rows.some((row) => row.given);
  const hasExpected = rows.some((row) => row.expected);
  const hasTime = rows.some((row) => row.seconds !== null);
  const hasTries = rows.some((row) => row.tries !== null);
  const active = selected === null ? null : rows[selected];
  const colors = { correct: 'bg-success', incorrect: 'bg-destructive', open: 'bg-muted-foreground/40' };
  const summary = summarizeQuestionDetails(rows);
  const summaryItems = [
    { label: 'Goed', count: summary.correct, color: colors.correct },
    { label: 'Fout', count: summary.incorrect, color: colors.incorrect },
    { label: 'Niet gemaakt', count: summary.open, color: colors.open },
    ...(summary.unknown ? [{ label: 'Niet bekend', count: summary.unknown, color: 'bg-muted-foreground/20' }] : []),
  ];

  return (
    <div className="space-y-2">
      <section aria-label="Resultaat per vraag" className="rounded-lg border bg-background/50 p-3 space-y-3">
        <div aria-label="Samenvatting van de vragen" className="rounded-md border bg-card p-3 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">Samenvatting</h3>
            <span className="text-xs text-muted-foreground">{summary.total} vragen</span>
          </div>
          <div className="flex h-3 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            {summaryItems.filter(item => item.count > 0).map(item => (
              <span key={item.label} className={item.color} style={{ width: `${item.count / summary.total * 100}%` }} />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {summaryItems.map(item => (
              <div key={item.label} className="flex items-center gap-2 text-xs">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-sm ${item.color}`} aria-hidden="true" />
                <span><strong className="text-base tabular-nums">{item.count}</strong> {item.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Resultaat per vraag</h3>
          <p className="text-xs text-muted-foreground">Klik op een staaf om het antwoord te bekijken.</p>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {(['correct', 'incorrect', 'open'] as const).map(status => <span key={status} className="flex items-center gap-1.5"><span className={`h-2.5 w-2.5 rounded-sm ${colors[status]}`} />{QUESTION_STATUS_LABELS[status]}</span>)}
          {rows.some(row => row.status === null) && <span className="text-muted-foreground">? = niet bekend</span>}
        </div>
        <div className="grid gap-1.5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(34px, 1fr))' }}>
          {rows.map((row, index) => <button
            key={index}
            type="button"
            aria-label={`Vraag ${row.number}: ${row.status ? QUESTION_STATUS_LABELS[row.status] : 'Niet bekend'}`}
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
            className={`site-no-hover flex flex-col items-center gap-1 rounded-md p-1 text-xs transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${selected === index ? 'ring-2 ring-primary bg-primary/5' : 'hover:ring-2 hover:ring-primary/40'}`}
          >
            <span className={`flex h-12 w-full items-center justify-center rounded-sm text-white ${row.status ? colors[row.status] : 'bg-muted-foreground/40'}`}>
              {row.status === 'correct' ? <CheckCircle className="h-3.5 w-3.5" /> : row.status === 'incorrect' ? <XCircle className="h-3.5 w-3.5" /> : row.status === 'open' ? <MinusCircle className="h-3.5 w-3.5" /> : '?'}
            </span>
            <span className="font-medium">{row.number}</span>
          </button>)}
        </div>
        {active && <div className="rounded-md border bg-card p-3 space-y-2 text-xs" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2"><strong>Vraag {active.number}</strong><StatusBadge status={active.status} /></div>
          {active.section && <p className="text-muted-foreground">{active.section}</p>}
          {active.question && <p><AnswerText text={active.question} /></p>}
          <dl className="grid grid-cols-2 gap-3">
            <div><dt className="text-muted-foreground mb-1">Antwoord leerling</dt><dd><AnswerText text={active.given} /></dd></div>
            <div><dt className="text-muted-foreground mb-1">Juiste antwoord</dt><dd><AnswerText text={active.expected} /></dd></div>
            {active.seconds !== null && <div><dt className="text-muted-foreground">Tijd</dt><dd>{formatModuleDuration(active.seconds)}</dd></div>}
            {active.tries !== null && <div><dt className="text-muted-foreground">Pogingen</dt><dd>{active.tries}</dd></div>}
          </dl>
        </div>}
      </section>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-1.5 text-xs font-medium text-primary"
      >
        <ListChecks className="h-3.5 w-3.5" />
        {open ? "Verberg uitsplitsing per vraag" : `Uitsplitsing per vraag (${rows.length})`}
        {open ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
      </button>
      {open && (
        <div className="overflow-x-auto rounded-md border">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/60 text-muted-foreground">
              <tr>
                <th className="px-2 py-1.5 font-medium">Vraag</th>
                {hasQuestion && <th className="px-2 py-1.5 font-medium">Opdracht</th>}
                {hasGiven && <th className="px-2 py-1.5 font-medium">Antwoord leerling</th>}
                {hasExpected && <th className="px-2 py-1.5 font-medium">Juiste antwoord</th>}
                <th className="px-2 py-1.5 font-medium">Resultaat</th>
                {hasTries && <th className="px-2 py-1.5 font-medium">Pogingen</th>}
                {hasTime && <th className="px-2 py-1.5 font-medium">Tijd</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={index} className="border-t align-top">
                  <td className="px-2 py-1.5 font-semibold">{row.number}</td>
                  {hasQuestion && (
                    <td className="px-2 py-1.5">
                      {row.question && <span className="block"><AnswerText text={row.question} /></span>}
                      {row.section && <span className="block text-[10px] text-muted-foreground">{row.section}</span>}
                      {!row.question && !row.section && <span className="text-muted-foreground">–</span>}
                    </td>
                  )}
                  {hasGiven && <td className="px-2 py-1.5"><AnswerText text={row.given} /></td>}
                  {hasExpected && <td className="px-2 py-1.5"><AnswerText text={row.expected} /></td>}
                  <td className="px-2 py-1.5"><StatusBadge status={row.status} /></td>
                  {hasTries && <td className="px-2 py-1.5">{row.tries ?? "–"}</td>}
                  {hasTime && <td className="px-2 py-1.5 whitespace-nowrap">{row.seconds === null ? "–" : formatModuleDuration(row.seconds)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default QuestionBreakdown;
