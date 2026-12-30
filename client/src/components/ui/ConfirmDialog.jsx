import { Dialog } from './Dialog.jsx';
import { Button } from './Button.jsx';

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Delete',
  isPending = false,
  onConfirm,
  onClose,
}) {
  return (
    <Dialog open={open} onClose={onClose} title={title} maxWidth="max-w-sm">
      <p className="text-sm text-muted-foreground">{description}</p>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={onClose} disabled={isPending}>
          Cancel
        </Button>
        <Button variant="destructiveSolid" size="sm" onClick={onConfirm} disabled={isPending}>
          {isPending ? 'Deleting...' : confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}
