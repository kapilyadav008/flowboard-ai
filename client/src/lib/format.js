export const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

export const LIST_STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'review', label: 'Review' },
  { value: 'done', label: 'Done' },
  { value: 'custom', label: 'Custom' },
];

export function formatPriority(priority) {
  return PRIORITY_OPTIONS.find((opt) => opt.value === priority)?.label ?? 'Medium';
}

export function formatListStatus(status) {
  return LIST_STATUS_OPTIONS.find((opt) => opt.value === status)?.label ?? 'Custom';
}

export function formatShortDate(isoDate) {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function toDateInputValue(isoDate) {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

export function formatRelativeDate(isoDate) {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((startOfToday - startOfTarget) / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return 'Updated today';
  if (diffDays === 1) return 'Updated yesterday';
  if (diffDays < 7) return `Updated ${diffDays} days ago`;
  return `Updated ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
}

export function getBoardStats(board) {
  const lists = board?.lists || [];
  let totalTasks = 0;
  let doneTasks = 0;

  for (const list of lists) {
    const count = list.cards?.length || 0;
    totalTasks += count;
    if (list.status === 'done') {
      doneTasks += count;
    }
  }

  const percent = totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 100);
  return { totalTasks, doneTasks, percent };
}

export function applyLocalCardMove(board, { cardId, sourceListId, targetListId, targetIndex }) {
  if (!board?.lists) return board;

  const sourceList = board.lists.find((l) => l.id === sourceListId);
  const targetList = board.lists.find((l) => l.id === targetListId);
  if (!sourceList || !targetList) return board;

  const movedCard = sourceList.cards.find((c) => c.id === cardId);
  if (!movedCard) return board;

  return {
    ...board,
    lists: board.lists.map((list) => {
      let cards = list.cards;

      if (list.id === sourceListId) {
        cards = cards.filter((c) => c.id !== cardId);
      }

      if (list.id === targetListId) {
        const clampedIndex = Math.max(0, Math.min(targetIndex, cards.length));
        const nextCards = [...cards];
        nextCards.splice(clampedIndex, 0, movedCard);
        return { ...list, cards: nextCards };
      }

      return list.id === sourceListId ? { ...list, cards } : list;
    }),
  };
}
