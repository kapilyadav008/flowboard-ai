import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Ellipsis, Pencil, Trash2 } from 'lucide-react';
import { formatRelativeDate, getBoardStats } from '../../lib/format.js';
import { Button } from '../ui/Button.jsx';

export function BoardRow({ board, highlighted, onRename, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const { totalTasks, doneTasks, percent } = getBoardStats(board);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  const subtitleParts = [];
  if (board.description) subtitleParts.push(board.description);
  const updatedText = formatRelativeDate(board.updatedAt);
  if (updatedText) subtitleParts.push(updatedText);

  return (
    <div
      className={`group relative flex items-center gap-4 border-b border-border px-4 py-5 transition-colors hover:bg-accent/50 ${
        highlighted ? 'rounded-sm bg-accent/50' : ''
      }`}
    >
      <Link
        to={`/boards/${board.id}`}
        className="flex min-w-0 flex-1 items-center gap-6 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-medium text-foreground">{board.title}</h2>
          <p className="mt-1 truncate text-sm text-muted-foreground">
            {subtitleParts.join(' · ') || 'Board'}
          </p>
          <div
            role="progressbar"
            aria-label={`${board.title} completion`}
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-3 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        <div className="hidden shrink-0 items-center gap-6 text-right text-sm sm:flex">
          <span className="text-muted-foreground">
            {doneTasks} of {totalTasks} {totalTasks === 1 ? 'task' : 'tasks'}
          </span>
          <span className="w-10 font-medium tabular-nums">{percent}%</span>
        </div>

        <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
      </Link>

      <div className="relative shrink-0" ref={menuRef}>
        <Button
          variant="ghost"
          size="iconSm"
          aria-label={`Actions for ${board.title}`}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <Ellipsis className="size-4" />
        </Button>

        {menuOpen && (
          <div
            role="menu"
            className="absolute right-0 top-full z-20 mt-1 w-40 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-sm"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onRename(board);
              }}
              className="flex w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-left text-sm hover:bg-accent"
            >
              <Pencil className="size-3.5 text-muted-foreground" />
              Edit board
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onDelete(board);
              }}
              className="flex w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-left text-sm text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="size-3.5" />
              Delete board
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
