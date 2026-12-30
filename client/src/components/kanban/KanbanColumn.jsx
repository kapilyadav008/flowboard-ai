import { useState, useRef, useEffect } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Ellipsis, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { TaskCard } from './TaskCard.jsx';

export function KanbanColumn({
  list,
  index,
  selectedCardId,
  isAddingCard,
  dragDisabled = false,
  isActiveDropTarget = false,
  onOpenCard,
  onAddCard,
  onEditList,
  onDeleteList,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [composing, setComposing] = useState(false);
  const [cardTitle, setCardTitle] = useState('');
  const [cardError, setCardError] = useState('');
  const menuRef = useRef(null);
  const inputRef = useRef(null);

  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `list:${list.id}`,
    data: { type: 'list', listId: list.id },
  });

  const bgClass = index % 2 === 0 ? 'bg-muted' : 'bg-secondary';
  const showDropHighlight = isOver || isActiveDropTarget;

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (composing) {
      inputRef.current?.focus();
    }
  }, [composing]);

  const handleSubmitCard = async (event) => {
    event.preventDefault();
    const trimmed = cardTitle.trim();
    if (!trimmed) {
      setCardError('Enter a task title.');
      return;
    }
    setCardError('');
    try {
      await onAddCard(list.id, { title: trimmed });
      setCardTitle('');
      setComposing(false);
    } catch {
      // Conflict/error feedback is handled by the parent page.
    }
  };

  const cardIds = list.cards.map((card) => card.id);

  return (
    <section
      ref={setDropRef}
      aria-label={`${list.title}, ${list.cards.length} ${list.cards.length === 1 ? 'task' : 'tasks'}`}
      className={`flex w-60 shrink-0 flex-col gap-2 rounded-md border p-2 transition-colors ${bgClass} ${
        showDropHighlight ? 'border-primary bg-accent/60' : 'border-border'
      }`}
    >
      <header className="flex items-center justify-between gap-2 px-1 py-1">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="truncate text-sm font-medium text-foreground">{list.title}</h2>
          <span className="text-xs tabular-nums text-muted-foreground">{list.cards.length}</span>
        </div>

        <div className="relative shrink-0" ref={menuRef}>
          <Button
            variant="ghost"
            size="iconSm"
            aria-label={`${list.title} list menu`}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <Ellipsis className="size-4" />
          </Button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full z-20 mt-1 w-36 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-sm"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onEditList(list);
                }}
                className="flex w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-left text-sm hover:bg-accent"
              >
                <Pencil className="size-3.5 text-muted-foreground" />
                Edit list
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onDeleteList(list);
                }}
                className="flex w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-left text-sm text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="size-3.5" />
                Delete list
              </button>
            </div>
          )}
        </div>
      </header>

      <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
        <div className="flex min-h-[2.5rem] flex-col gap-2">
          {list.cards.length === 0 && showDropHighlight && (
            <div className="flex h-14 items-center justify-center rounded-md border border-dashed border-primary/50 bg-card/60 text-xs text-muted-foreground">
              Drop task here
            </div>
          )}
          {list.cards.map((card) => (
            <TaskCard
              key={card.id}
              card={card}
              listId={list.id}
              selected={selectedCardId === card.id}
              dragDisabled={dragDisabled}
              onOpen={(selected) => onOpenCard(list, selected)}
            />
          ))}
        </div>
      </SortableContext>

      {composing ? (
        <form onSubmit={handleSubmitCard} className="mt-1 space-y-2 rounded-md border border-border bg-card p-2">
          <textarea
            ref={inputRef}
            rows={2}
            value={cardTitle}
            maxLength={160}
            placeholder="Task title..."
            onChange={(e) => setCardTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmitCard(e);
              }
              if (e.key === 'Escape') {
                setComposing(false);
                setCardTitle('');
                setCardError('');
              }
            }}
            className="w-full resize-none rounded-sm border border-input bg-card px-2 py-1.5 text-sm placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
          />
          {cardError && <p className="text-xs text-destructive">{cardError}</p>}
          <div className="flex items-center gap-1.5">
            <Button type="submit" size="sm" disabled={isAddingCard}>
              {isAddingCard ? 'Adding...' : 'Add card'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setComposing(false);
                setCardTitle('');
                setCardError('');
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          className="mt-0.5 justify-start text-muted-foreground hover:text-foreground"
          onClick={() => setComposing(true)}
        >
          <Plus className="size-4" />
          Add card
        </Button>
      )}
    </section>
  );
}
