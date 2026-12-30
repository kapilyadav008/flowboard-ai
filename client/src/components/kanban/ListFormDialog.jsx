import { useEffect, useState } from 'react';
import { Dialog } from '../ui/Dialog.jsx';
import { Button } from '../ui/Button.jsx';
import { LIST_STATUS_OPTIONS } from '../../lib/format.js';

export function ListFormDialog({
  open,
  mode = 'create',
  initialTitle = '',
  initialStatus = 'custom',
  isPending = false,
  errorMessage = '',
  onSubmit,
  onClose,
}) {
  const [title, setTitle] = useState(initialTitle);
  const [status, setStatus] = useState(initialStatus);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (open) {
      setTitle(initialTitle);
      setStatus(initialStatus);
      setValidationError('');
    }
  }, [open, initialTitle, initialStatus]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setValidationError('List title is required.');
      return;
    }
    setValidationError('');
    onSubmit({ title: trimmed, status });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={mode === 'create' ? 'Add list' : 'Edit list'}
      maxWidth="max-w-sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="list-title-input" className="block text-sm font-medium">
            Title
          </label>
          <input
            id="list-title-input"
            type="text"
            value={title}
            maxLength={80}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Backlog"
            className="mt-1.5 w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
          />
          {validationError && (
            <p className="mt-1.5 text-xs text-destructive">{validationError}</p>
          )}
        </div>

        <div>
          <label htmlFor="list-status-select" className="block text-sm font-medium">
            Status category
          </label>
          <select
            id="list-status-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="mt-1.5 w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
          >
            {LIST_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {errorMessage && (
          <p role="alert" className="text-xs text-destructive">
            {errorMessage}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={isPending}>
            {isPending
              ? mode === 'create'
                ? 'Adding...'
                : 'Saving...'
              : mode === 'create'
                ? 'Add list'
                : 'Save changes'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
