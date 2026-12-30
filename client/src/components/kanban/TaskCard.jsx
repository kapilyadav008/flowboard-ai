import { GripVertical } from 'lucide-react';
import { formatPriority, formatShortDate } from '../../lib/format.js';

export function TaskCard({ card, selected, onOpen }) {
  const priorityLabel = formatPriority(card.priority);
  const dueDateLabel = formatShortDate(card.dueDate);

  return (
    <button
      type="button"
      onClick={() => onOpen(card)}
      aria-label={`Open task details: ${card.title}`}
      className={`flex w-full items-start gap-2 rounded-md border p-2.5 text-left shadow-2xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        selected
          ? 'border-primary bg-accent text-accent-foreground'
          : 'border-border bg-card text-card-foreground hover:border-primary/60 hover:bg-accent/50'
      }`}
    >
      <GripVertical
        className="mt-0.5 size-4 shrink-0 text-muted-foreground/70"
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium leading-5 text-foreground">{card.title}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className={card.priority === 'urgent' ? 'font-medium text-destructive' : ''}>
            {priorityLabel}
          </span>
          {dueDateLabel && <span>{dueDateLabel}</span>}
        </div>
      </div>
    </button>
  );
}
