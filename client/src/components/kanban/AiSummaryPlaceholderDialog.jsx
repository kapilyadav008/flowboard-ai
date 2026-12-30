import { Dialog } from '../ui/Dialog.jsx';
import { Button } from '../ui/Button.jsx';

export function AiSummaryPlaceholderDialog({ open, boardTitle, taskCount, onClose }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`${boardTitle} summary`}
      description={`Board snapshot · based on ${taskCount} ${taskCount === 1 ? 'task' : 'tasks'}`}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        <div className="border-l-2 border-primary pl-4">
          <h3 className="text-sm font-medium">Coming in Phase 4</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Gemini-powered AI board summaries will be connected in Phase 4 to analyze priorities,
            upcoming due dates, and suggested next steps.
          </p>
        </div>
        <div className="flex justify-end">
          <Button size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
