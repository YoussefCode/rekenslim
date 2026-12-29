import React from "react";
import { CheckCircle, XCircle, Clock, Target } from "lucide-react";
import { getQuestionDetails } from "@/lib/question-details";
import { getModuleScore } from "@/lib/module-score";
import QuestionBreakdown from '@/components/QuestionBreakdown';
import { formatModuleDuration, getModuleDuration, MODULE_DURATION_SOURCE_LABELS } from '@/lib/module-duration';

interface DomainResultCardProps {
  resultData: Record<string, any>;
  submittedAt: string;
}

const DomainResultCard: React.FC<DomainResultCardProps> = ({ resultData, submittedAt }) => {
  const raw: any = resultData || {};
  const duration = getModuleDuration(raw);

  const details = getQuestionDetails(raw);
  const { score, total, percentage } = getModuleScore(raw);
  const hasScoreData = score !== null && total !== null;
  const hasQuestionVerdicts = details.some(d => d.status !== null);
  const derivedCorrect = hasQuestionVerdicts ? details.filter(d => d.status === 'correct').length : hasScoreData ? Number(score) : null;
  const derivedIncorrect = hasQuestionVerdicts ? details.filter(d => d.status === 'incorrect').length : null;
  const skippedCount = details.filter(d => d.status === 'open').length;
  const timeValues = details.flatMap(d => d.seconds === null ? [] : [d.seconds]);
  const avgTimeSeconds = timeValues.length ? Math.round(timeValues.reduce((s, v) => s + v, 0) / timeValues.length) : null;

  const getScoreColor = (pct: number) => {
    if (pct >= 70) return "text-green-600";
    if (pct >= 50) return "text-amber-600";
    return "text-red-600";
  };

  const getProgressColor = (pct: number) => {
    if (pct >= 70) return "bg-green-500";
    if (pct >= 50) return "bg-amber-500";
    return "bg-red-500";
  };

  return (
    <div className="bg-card border rounded-lg p-3 space-y-3">
      {/* Header with date */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          {new Date(submittedAt).toLocaleString("nl-NL", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
        {percentage !== null && (
          <span className={`text-lg font-bold ${getScoreColor(percentage)}`}>
            {percentage}%
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md bg-primary/5 px-3 py-2 text-sm">
        <Clock className="h-4 w-4 text-primary" />
        <span>Duur van deze poging:</span>
        <strong>{formatModuleDuration(duration?.seconds)}</strong>
        {duration?.source && duration.source !== 'module' && <span className="w-full text-xs text-muted-foreground">{MODULE_DURATION_SOURCE_LABELS[duration.source]}.</span>}
      </div>

      {hasScoreData || hasQuestionVerdicts ? (
        <>
          {/* Progress bar */}
          <div className="space-y-1">
            <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${getProgressColor(percentage ?? 0)}`}
                style={{ width: `${percentage ?? 0}%` }}
              />
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="bg-green-50 dark:bg-green-950/30 rounded-md p-2">
              <div className="flex items-center justify-center gap-1">
                <CheckCircle className="h-3.5 w-3.5 text-green-600" />
                <span className="text-sm font-semibold text-green-700 dark:text-green-400">{derivedCorrect ?? "–"}</span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5">Goed</p>
            </div>
            <div className="bg-red-50 dark:bg-red-950/30 rounded-md p-2">
              <div className="flex items-center justify-center gap-1">
                <XCircle className="h-3.5 w-3.5 text-red-600" />
                <span className="text-sm font-semibold text-red-700 dark:text-red-400">{derivedIncorrect ?? "–"}</span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5">Fout</p>
            </div>
            <div className="bg-muted/50 rounded-md p-2">
              <div className="flex items-center justify-center gap-1">
                <Target className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-sm font-semibold text-foreground">{hasScoreData ? `${score}/${total}` : "–"}</span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5">Score</p>
            </div>
            <div className="bg-muted/50 rounded-md p-2">
              <div className="flex items-center justify-center gap-1">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-sm font-semibold text-foreground">{formatModuleDuration(avgTimeSeconds)}</span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5">Gem. tijd</p>
            </div>
          </div>

          {/* Skipped indicator */}
          {skippedCount > 0 && (
            <p className="text-[10px] text-muted-foreground text-center">
              {skippedCount} vraag/vragen overgeslagen
            </p>
          )}
        </>
      ) : (
        <p className="rounded-md bg-muted/40 p-3 text-sm text-muted-foreground">
          {percentage !== null ? `Score: ${percentage}%. ` : ""}
          Deze module heeft geen uitsplitsing per vraag meegestuurd.
        </p>
      )}

      {typeof raw.kortVerslag === 'string' && <p className="text-xs leading-relaxed text-muted-foreground">{raw.kortVerslag}</p>}
      <QuestionBreakdown resultData={raw} />
    </div>
  );
};

// Keep an unexpected uploaded result from taking down the entire pupil page.
class ResultBoundary extends React.Component<React.PropsWithChildren, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <div role="alert" className="rounded-lg border p-4 text-sm space-y-2">
      <p>Deze poging kon niet worden weergegeven. De opgeslagen resultaten zijn behouden.</p>
      <button type="button" className="text-primary underline" onClick={() => this.setState({ failed: false })}>Probeer deze poging opnieuw</button>
    </div>;
    return this.props.children;
  }
}

export default function SafeDomainResultCard(props: DomainResultCardProps) {
  return <ResultBoundary key={props.submittedAt}><DomainResultCard {...props} /></ResultBoundary>;
}
