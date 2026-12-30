import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import { formatPriority, formatShortDate } from '../../lib/format.js';

export function TaskCard({ card, listId, selected, dragDisabled = false, isOverlay = false, onOpen }) {
  const sortable = useSortable({
    id: card.id,
    data: { type: 'card', listId, card },
    disabled: isOverlay || dragDisabled,
  });

  const priorityLabel = formatPriority(card.priority);
  const dueDateLabel = formatShortDate(card.dueDate);

  const style = isOverlay
    ? undefined
    : {
        transform: CSS.Transform.toString(sortable.transform),
        transition: sortable.transition,
      };

  const isDragging = !isOverlay && sortable.isDragging;

  return (
    <div
      ref={isOverlay ? undefined : sortable.setNodeRef}
      style={style}
      className={`group flex w-full items-start gap-1.5 rounded-md border p-2.5 text-left transition-colors ${
        isOverlay
          ? 'border-primary bg-card shadow-md'
          : isDragging
            ? 'border-dashed border-primary/50 bg-accent/40 opacity-50'
            : selected
              ? 'border-primary bg-accent text-accent-foreground shadow-2xs'
              : 'border-border bg-card text-card-foreground shadow-2xs hover:border-primary/60 hover:bg-accent/50'
      }`}
    >
      <button
        type="button"
        aria-label={`Drag task: ${card.title}`}
        disabled={dragDisabled}
        className={`mt-0.5 shrink-0 touch-none rounded-sm p-0.5 text-muted-foreground/70 transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 ${
          isOverlay ? 'cursor-grabbing' : 'cursor-grab active:cursor-grabbing'
        }`}
        {...(isOverlay ? {} : sortable.attributes)}
        {...(isOverlay ? {} : sortable.listeners)}
      >
        <GripVertical className="size-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={() => onOpen?.(card)}
        aria-label={`Open task details: ${card.title}`}
        className="min-w-0 flex-1 rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <p className="text-sm font-medium leading-5 text-foreground">{card.title}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className={card.priority === 'urgent' ? 'font-medium text-destructive' : ''}>
            {priorityLabel}
          </span>
          {dueDateLabel && <span>{dueDateLabel}</span>}
        </div>
      </button>
    </div>
  );
}
