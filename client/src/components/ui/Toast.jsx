import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export function Toast({ notice, onDismiss }) {
  if (!notice) return null;

  const isError = notice.type === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`fixed bottom-4 right-4 z-[60] flex max-w-sm items-start gap-2.5 rounded-md border px-4 py-3 text-sm shadow-sm ${
        isError
          ? 'border-destructive/30 bg-card text-destructive'
          : 'border-primary/30 bg-card text-foreground'
      }`}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 size-4 shrink-0" />
      ) : (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
      )}
      <p className="flex-1 text-foreground">{notice.message}</p>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={onDismiss}
        className="rounded-sm p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}
