import React, { useMemo, useState } from "react";
import { CheckCircle, ChevronDown, ChevronUp, ListChecks, MinusCircle, XCircle } from "lucide-react";
import { formatModuleDuration } from "@/lib/module-duration";
import { getQuestionDetails, QUESTION_STATUS_LABELS, type QuestionStatus } from "@/lib/question-details";

/** Shows "3/4" from a module as a stacked fraction, built from React elements only. */
const AnswerText: React.FC<{ text: string | null }> = ({ text }) => {
  if (!text) return <span className="text-muted-foreground">–</span>;
  const parts = text.split(/(\d+\/\d+)/g);
  return (
    <span className="fraction-container break-words">
      {parts.map((part, index) => {
        const match = /^(\d+)\/(\d+)$/.exec(part);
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
  const rows = useMemo(() => getQuestionDetails(resultData), [resultData]);
  if (rows.length === 0) return null;

  const hasQuestion = rows.some((row) => row.question || row.section);
  const hasGiven = rows.some((row) => row.given);
  const hasExpected = rows.some((row) => row.expected);
  const hasTime = rows.some((row) => row.seconds !== null);
  const hasTries = rows.some((row) => row.tries !== null);

  return (
    <div className="space-y-2">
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
