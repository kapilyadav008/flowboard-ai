import { useEffect, useState } from 'react';
import { Dialog } from '../ui/Dialog.jsx';
import { Button } from '../ui/Button.jsx';

export function BoardFormDialog({
  open,
  mode = 'create',
  initialTitle = '',
  initialDescription = '',
  isPending = false,
  errorMessage = '',
  onSubmit,
  onClose,
}) {
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (open) {
      setTitle(initialTitle);
      setDescription(initialDescription);
      setValidationError('');
    }
  }, [open, initialTitle, initialDescription]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setValidationError('Board title is required.');
      return;
    }
    setValidationError('');
    onSubmit({
      title: trimmedTitle,
      description: description.trim(),
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={mode === 'create' ? 'Create board' : 'Edit board'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="board-title-input" className="block text-sm font-medium">
            Title
          </label>
          <input
            id="board-title-input"
            type="text"
            value={title}
            maxLength={120}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Spring product launch"
            className="mt-1.5 w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
          />
          {validationError && (
            <p className="mt-1.5 text-xs text-destructive">{validationError}</p>
          )}
        </div>

        <div>
          <label htmlFor="board-description-input" className="block text-sm font-medium">
            Description <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <textarea
            id="board-description-input"
            rows={3}
            value={description}
            maxLength={1000}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short summary of this board"
            className="mt-1.5 w-full resize-none rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
          />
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
                ? 'Creating...'
                : 'Saving...'
              : mode === 'create'
                ? 'Create board'
                : 'Save changes'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
