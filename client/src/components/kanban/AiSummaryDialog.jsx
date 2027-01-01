import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { Dialog } from '../ui/Dialog.jsx';
import { Button } from '../ui/Button.jsx';

function formatGeneratedTime(isoDate) {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function StatItem({ label, value, highlight = false }) {
  return (
    <div className="rounded-sm border border-border bg-muted/40 px-3 py-2">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={`mt-0.5 text-base font-semibold tabular-nums ${
          highlight && value > 0 ? 'text-destructive' : 'text-foreground'
        }`}
      >
        {value}
      </p>
    </div>
  );
}

export function AiSummaryDialog({
  open,
  boardTitle,
  boardVersion,
  summary,
  isLoading,
  error,
  onGenerate,
  onClose,
}) {
  const isStale = Boolean(summary && summary.boardVersion !== boardVersion);
  const stats = summary?.stats;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`${boardTitle} summary`}
      description={
        stats
          ? `Board snapshot · based on ${stats.totalTasks} ${stats.totalTasks === 1 ? 'task' : 'tasks'}`
          : 'Gemini-powered board snapshot'
      }
      maxWidth="max-w-lg"
      footer={
        <div className="flex items-center justify-end gap-2">
          {!isLoading && summary && !isStale && !error && (
            <Button variant="outline" size="sm" onClick={onGenerate} disabled={isLoading}>
              <RefreshCw className="size-3.5" />
              Refresh
            </Button>
          )}
          <Button size="sm" onClick={onClose}>
            Close summary
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <p className="rounded-sm border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          Relevant board titles, task details, priorities, and due dates are sent to Google Gemini
          to generate this summary.
        </p>

        {isStale && !isLoading && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-sm border border-border bg-accent/60 px-3 py-2 text-xs"
          >
            <span className="text-foreground">
              This board has changed since this summary was generated.
            </span>
            <Button variant="outline" size="sm" onClick={onGenerate} disabled={isLoading}>
              <RefreshCw className="size-3.5" />
              Regenerate
            </Button>
          </div>
        )}

        {isLoading && (
          <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
            <Loader2 className="size-5 animate-spin text-primary" />
            <p className="text-sm font-medium text-foreground">Generating summary...</p>
            <p className="text-xs text-muted-foreground">
              Analyzing your board statistics and tasks with Gemini.
            </p>
          </div>
        )}

        {!isLoading && error && (
          <div
            role="alert"
            className="rounded-md border border-destructive/30 bg-destructive/5 p-4"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">Could not generate summary</p>
                <p className="mt-1 text-xs text-muted-foreground">{error}</p>
              </div>
            </div>
            <div className="mt-3 flex justify-end">
              <Button variant="outline" size="sm" onClick={onGenerate}>
                <RefreshCw className="size-3.5" />
                Retry
              </Button>
            </div>
          </div>
        )}

        {!isLoading && !error && summary && (
          <div className="space-y-4">
            {stats && (
              <div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Completion progress</span>
                  <span className="font-medium tabular-nums text-foreground">
                    {stats.completionPercentage}%
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Board completion"
                  aria-valuenow={stats.completionPercentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted"
                >
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${stats.completionPercentage}%` }}
                  />
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  <StatItem label="Total" value={stats.totalTasks} />
                  <StatItem label="Completed" value={stats.completedTasks} />
                  <StatItem label="In progress" value={stats.inProgressTasks} />
                  <StatItem label="Remaining" value={stats.remainingTasks} />
                  <StatItem
                    label="High / Urgent"
                    value={stats.highPriorityPendingTasks}
                    highlight
                  />
                  <StatItem label="Overdue" value={stats.overdueTasks} highlight />
                </div>
              </div>
            )}

            {summary.empty ? (
              <div className="border-l-2 border-border pl-4">
                <h3 className="text-sm font-medium">No tasks to summarize yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Add a few cards to this board to generate a Gemini overview, risk analysis, and
                  recommended next steps.
                </p>
              </div>
            ) : (
              <>
                <p className="text-sm leading-6 text-foreground">{summary.overview}</p>

                {summary.risks?.length > 0 && (
                  <div className="border-l-2 border-primary pl-4">
                    <h3 className="text-sm font-medium text-foreground">Needs attention</h3>
                    <ul className="mt-1.5 space-y-1 text-sm text-muted-foreground">
                      {summary.risks.map((risk, idx) => (
                        <li key={idx}>{risk}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {summary.nextSteps?.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-foreground">Recommended next steps</h3>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm text-muted-foreground">
                      {summary.nextSteps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}

            <p className="text-xs text-muted-foreground">
              {summary.model ? `Generated by ${summary.model}` : 'Board statistics'}
              {summary.generatedAt ? ` · ${formatGeneratedTime(summary.generatedAt)}` : ''}
              {summary.cached ? ' · Cached for this version' : ''}
            </p>
          </div>
        )}
      </div>
    </Dialog>
  );
}
