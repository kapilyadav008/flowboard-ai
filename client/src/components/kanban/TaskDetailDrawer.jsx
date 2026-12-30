import { useEffect, useState, useRef } from 'react';
import { X } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { ConfirmDialog } from '../ui/ConfirmDialog.jsx';
import { PRIORITY_OPTIONS, toDateInputValue } from '../../lib/format.js';

export function TaskDetailDrawer({
  open,
  list,
  lists = [],
  card,
  isSaving = false,
  isDeleting = false,
  errorMessage = '',
  onSave,
  onDelete,
  onClose,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [targetListId, setTargetListId] = useState('');
  const [validationError, setValidationError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const titleRef = useRef(null);

  useEffect(() => {
    if (open && card && list) {
      setTitle(card.title || '');
      setDescription(card.description || '');
      setPriority(card.priority || 'medium');
      setDueDate(toDateInputValue(card.dueDate));
      setTargetListId(list.id);
      setValidationError('');
      setConfirmOpen(false);
    }
  }, [open, card, list]);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => titleRef.current?.focus());
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !confirmOpen) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, confirmOpen, onClose]);

  if (!open || !card || !list) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setValidationError('Task title is required.');
      return;
    }
    setValidationError('');
    onSave({
      title: trimmedTitle,
      description: description.trim(),
      priority,
      dueDate: dueDate || null,
      targetListId: targetListId || list.id,
    });
  };

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-foreground/20"
        aria-hidden="true"
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Task details"
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border bg-card text-card-foreground shadow-sm"
      >
        <header className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-base font-semibold">Task details</h2>
          <Button variant="ghost" size="iconSm" aria-label="Close task details" onClick={onClose}>
            <X className="size-4" />
          </Button>
        </header>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <div>
              <label htmlFor="task-title" className="block text-sm font-medium">
                Title
              </label>
              <input
                ref={titleRef}
                id="task-title"
                type="text"
                value={title}
                maxLength={160}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
              />
              {validationError && (
                <p className="mt-1.5 text-xs text-destructive">{validationError}</p>
              )}
            </div>

            <div>
              <label htmlFor="task-description" className="block text-sm font-medium">
                Description
              </label>
              <textarea
                id="task-description"
                rows={5}
                value={description}
                maxLength={4000}
                placeholder="Add context, requirements, or notes..."
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1.5 w-full resize-none rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
              />
            </div>

            <div>
              <label htmlFor="task-priority" className="block text-sm font-medium">
                Priority
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="mt-1.5 w-full max-w-[140px] rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
              >
                {PRIORITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="task-due-date" className="block text-sm font-medium">
                    Due date
                  </label>
                  {dueDate && (
                    <button
                      type="button"
                      onClick={() => setDueDate('')}
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <input
                  id="task-due-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
                />
              </div>

              <div>
                <label htmlFor="task-list-select" className="block text-sm font-medium">
                  List status
                </label>
                <select
                  id="task-list-select"
                  value={targetListId}
                  onChange={(e) => setTargetListId(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
                >
                  {lists.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {errorMessage && (
              <p role="alert" className="text-xs text-destructive">
                {errorMessage}
              </p>
            )}
          </div>

          <footer className="flex items-center justify-between gap-3 border-t border-border px-6 py-4">
            <Button
              variant="destructive"
              size="md"
              onClick={() => setConfirmOpen(true)}
              disabled={isSaving || isDeleting}
            >
              Delete task
            </Button>
            <Button type="submit" size="md" disabled={isSaving || isDeleting}>
              {isSaving ? 'Saving...' : 'Save changes'}
            </Button>
          </footer>
        </form>
      </aside>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this task?"
        description={`This removes "${card.title}" from ${list.title}.`}
        confirmLabel="Delete task"
        isPending={isDeleting}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          onDelete();
        }}
      />
    </>
  );
}
