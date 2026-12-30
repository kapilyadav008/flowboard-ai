import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ellipsis, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react';
import {
  fetchBoard,
  updateBoard,
  deleteBoard,
  createList,
  updateList,
  deleteList,
  createCard,
  updateCard,
  deleteCard,
} from '../api/boardsApi.js';
import { getBoardStats } from '../lib/format.js';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { Toast } from '../components/ui/Toast.jsx';
import { BoardFormDialog } from '../components/boards/BoardFormDialog.jsx';
import { KanbanColumn } from '../components/kanban/KanbanColumn.jsx';
import { ListFormDialog } from '../components/kanban/ListFormDialog.jsx';
import { TaskDetailDrawer } from '../components/kanban/TaskDetailDrawer.jsx';
import { AiSummaryPlaceholderDialog } from '../components/kanban/AiSummaryPlaceholderDialog.jsx';

export function BoardDetailPage() {
  const { boardId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { status: workspaceStatus } = useWorkspace();

  const [boardMenuOpen, setBoardMenuOpen] = useState(false);
  const [editBoardOpen, setEditBoardOpen] = useState(false);
  const [deleteBoardOpen, setDeleteBoardOpen] = useState(false);
  const [aiDialogOpen, setAiDialogOpen] = useState(false);

  const [listDialog, setListDialog] = useState(null); // { mode: 'create' | 'edit', list? }
  const [deletingList, setDeletingList] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null); // { listId, cardId }
  const [notice, setNotice] = useState(null);

  const boardMenuRef = useRef(null);

  const showNotice = useCallback((type, message) => {
    setNotice({ type, message });
  }, []);

  useEffect(() => {
    if (!boardMenuOpen) return;
    const handleOutside = (event) => {
      if (boardMenuRef.current && !boardMenuRef.current.contains(event.target)) {
        setBoardMenuOpen(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') setBoardMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [boardMenuOpen]);

  const {
    data: board,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['board', boardId],
    queryFn: () => fetchBoard(boardId),
    enabled: workspaceStatus === 'ready' && Boolean(boardId),
  });

  const applyBoardUpdate = useCallback(
    (updatedBoard) => {
      queryClient.setQueryData(['board', boardId], updatedBoard);
      queryClient.invalidateQueries({ queryKey: ['boards'] });
    },
    [queryClient, boardId]
  );

  const handleMutationError = useCallback(
    (err, fallback) => {
      if (err?.code === 'VERSION_CONFLICT') {
        queryClient.invalidateQueries({ queryKey: ['board', boardId] });
        queryClient.invalidateQueries({ queryKey: ['boards'] });
        showNotice(
          'error',
          'This board was modified by another request. We refreshed it with the latest changes — please try again.'
        );
        return;
      }
      showNotice('error', err?.message || fallback);
    },
    [queryClient, boardId, showNotice]
  );

  const updateBoardMutation = useMutation({
    mutationFn: (payload) => updateBoard(boardId, payload),
    onSuccess: (updated) => {
      applyBoardUpdate(updated);
      setEditBoardOpen(false);
      showNotice('success', 'Board updated.');
    },
    onError: (err) => handleMutationError(err, 'Could not update board.'),
  });

  const deleteBoardMutation = useMutation({
    mutationFn: () => deleteBoard(boardId, board?.version),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ['board', boardId] });
      queryClient.invalidateQueries({ queryKey: ['boards'] });
      navigate('/', { replace: true });
    },
    onError: (err) => {
      setDeleteBoardOpen(false);
      handleMutationError(err, 'Could not delete board.');
    },
  });

  const createListMutation = useMutation({
    mutationFn: (payload) => createList(boardId, payload),
    onSuccess: (data) => {
      applyBoardUpdate(data.board);
      setListDialog(null);
      showNotice('success', 'List added.');
    },
    onError: (err) => handleMutationError(err, 'Could not add list.'),
  });

  const updateListMutation = useMutation({
    mutationFn: ({ listId, payload }) => updateList(boardId, listId, payload),
    onSuccess: (data) => {
      applyBoardUpdate(data.board);
      setListDialog(null);
      showNotice('success', 'List updated.');
    },
    onError: (err) => handleMutationError(err, 'Could not update list.'),
  });

  const deleteListMutation = useMutation({
    mutationFn: (listId) => deleteList(boardId, listId, board.version),
    onSuccess: (updatedBoard) => {
      applyBoardUpdate(updatedBoard);
      if (selectedTask?.listId === deletingList?.id) {
        setSelectedTask(null);
      }
      setDeletingList(null);
      showNotice('success', 'List deleted.');
    },
    onError: (err) => {
      setDeletingList(null);
      handleMutationError(err, 'Could not delete list.');
    },
  });

  const createCardMutation = useMutation({
    mutationFn: ({ listId, payload }) => createCard(boardId, listId, payload),
    onSuccess: (data) => {
      applyBoardUpdate(data.board);
    },
    onError: (err) => handleMutationError(err, 'Could not create task.'),
  });

  const updateCardMutation = useMutation({
    mutationFn: ({ listId, cardId, payload }) => updateCard(boardId, listId, cardId, payload),
    onSuccess: (data) => {
      applyBoardUpdate(data.board);
      showNotice('success', 'Task saved.');
      setSelectedTask(null);
    },
    onError: (err) => handleMutationError(err, 'Could not save task.'),
  });

  const deleteCardMutation = useMutation({
    mutationFn: ({ listId, cardId }) => deleteCard(boardId, listId, cardId, board.version),
    onSuccess: (updatedBoard) => {
      applyBoardUpdate(updatedBoard);
      setSelectedTask(null);
      showNotice('success', 'Task deleted.');
    },
    onError: (err) => handleMutationError(err, 'Could not delete task.'),
  });

  if (isLoading) {
    return (
      <div className="p-6 sm:p-8" aria-busy="true" aria-label="Loading board">
        <div className="h-3.5 w-32 animate-pulse rounded-sm bg-muted" />
        <div className="mt-4 h-7 w-64 animate-pulse rounded-sm bg-muted" />
        <div className="my-4 h-px bg-border" />
        <div className="flex gap-3 overflow-hidden">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-72 w-60 shrink-0 animate-pulse rounded-md bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !board) {
    const isNotFound = error?.status === 404 || error?.status === 400;
    return (
      <div className="mx-auto max-w-lg px-6 py-16 text-center">
        <h1 className="text-xl font-semibold text-foreground">
          {isNotFound ? 'Board not found' : 'Unable to load board'}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {error?.message || 'This board may have been deleted or belongs to another workspace.'}
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Link
            to="/"
            className="inline-flex h-9 items-center rounded-md border border-border bg-card px-4 text-sm font-medium hover:bg-accent"
          >
            Back to boards
          </Link>
          {!isNotFound && (
            <Button variant="outline" onClick={() => refetch()}>
              Try again
            </Button>
          )}
        </div>
      </div>
    );
  }

  const { totalTasks, doneTasks, percent } = getBoardStats(board);
  const activeList = selectedTask
    ? board.lists.find((l) => l.id === selectedTask.listId) || null
    : null;
  const activeCard = activeList
    ? activeList.cards.find((c) => c.id === selectedTask.cardId) || null
    : null;

  return (
    <div className="min-w-0 p-5 sm:p-6">
      <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground hover:underline">
          Boards
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{board.title}</span>
      </nav>

      <header className="mt-4 flex flex-wrap items-center gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold tracking-tight text-foreground">
            {board.title}
          </h1>
        </div>

        <p className="text-sm text-muted-foreground">
          {totalTasks} {totalTasks === 1 ? 'task' : 'tasks'} · {doneTasks} done ({percent}%)
        </p>

        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setAiDialogOpen(true)}>
            <Sparkles className="size-4" />
            AI Summary
          </Button>

          <div className="relative" ref={boardMenuRef}>
            <Button
              variant="ghost"
              size="iconSm"
              aria-label="Board menu"
              aria-expanded={boardMenuOpen}
              onClick={() => setBoardMenuOpen((prev) => !prev)}
            >
              <Ellipsis className="size-4" />
            </Button>

            {boardMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full z-20 mt-1 w-40 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-sm"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setBoardMenuOpen(false);
                    setEditBoardOpen(true);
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
                    setBoardMenuOpen(false);
                    setDeleteBoardOpen(true);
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
      </header>

      <div className="my-4 border-b border-border" />

      <div className="overflow-x-auto pb-6">
        <div className="flex w-max items-start gap-3">
          {board.lists.map((list, idx) => (
            <KanbanColumn
              key={list.id}
              list={list}
              index={idx}
              selectedCardId={activeCard?.id || null}
              isAddingCard={createCardMutation.isPending}
              onOpenCard={(cardList, card) => {
                updateCardMutation.reset();
                setSelectedTask({ listId: cardList.id, cardId: card.id });
              }}
              onAddCard={(listId, cardPayload) =>
                createCardMutation.mutateAsync({
                  listId,
                  payload: { version: board.version, ...cardPayload },
                })
              }
              onEditList={(target) => {
                updateListMutation.reset();
                setListDialog({ mode: 'edit', list: target });
              }}
              onDeleteList={setDeletingList}
            />
          ))}

          <Button
            variant="outline"
            size="sm"
            className="mt-1 shrink-0"
            onClick={() => {
              createListMutation.reset();
              setListDialog({ mode: 'create' });
            }}
          >
            <Plus className="size-4" />
            Add list
          </Button>
        </div>
      </div>

      <BoardFormDialog
        open={editBoardOpen}
        mode="edit"
        initialTitle={board.title}
        initialDescription={board.description || ''}
        isPending={updateBoardMutation.isPending}
        errorMessage={updateBoardMutation.error?.message || ''}
        onClose={() => {
          updateBoardMutation.reset();
          setEditBoardOpen(false);
        }}
        onSubmit={(values) =>
          updateBoardMutation.mutate({
            version: board.version,
            title: values.title,
            description: values.description,
          })
        }
      />

      <ConfirmDialog
        open={deleteBoardOpen}
        title="Delete this board?"
        description={`This permanently removes "${board.title}" and all of its lists and tasks.`}
        confirmLabel="Delete board"
        isPending={deleteBoardMutation.isPending}
        onClose={() => setDeleteBoardOpen(false)}
        onConfirm={() => deleteBoardMutation.mutate()}
      />

      <ListFormDialog
        open={Boolean(listDialog)}
        mode={listDialog?.mode || 'create'}
        initialTitle={listDialog?.list?.title || ''}
        initialStatus={listDialog?.list?.status || 'custom'}
        isPending={createListMutation.isPending || updateListMutation.isPending}
        errorMessage={
          listDialog?.mode === 'edit'
            ? updateListMutation.error?.message || ''
            : createListMutation.error?.message || ''
        }
        onClose={() => setListDialog(null)}
        onSubmit={(values) => {
          if (listDialog?.mode === 'edit' && listDialog.list) {
            updateListMutation.mutate({
              listId: listDialog.list.id,
              payload: { version: board.version, ...values },
            });
          } else {
            createListMutation.mutate({ version: board.version, ...values });
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deletingList)}
        title="Delete this list?"
        description={`This removes "${deletingList?.title}" and its ${
          deletingList?.cards?.length || 0
        } ${(deletingList?.cards?.length || 0) === 1 ? 'task' : 'tasks'} from this board.`}
        confirmLabel="Delete list"
        isPending={deleteListMutation.isPending}
        onClose={() => setDeletingList(null)}
        onConfirm={() => deleteListMutation.mutate(deletingList.id)}
      />

      <TaskDetailDrawer
        open={Boolean(activeCard && activeList)}
        list={activeList}
        card={activeCard}
        isSaving={updateCardMutation.isPending}
        isDeleting={deleteCardMutation.isPending}
        errorMessage={updateCardMutation.error?.message || ''}
        onClose={() => setSelectedTask(null)}
        onSave={(values) =>
          updateCardMutation.mutate({
            listId: activeList.id,
            cardId: activeCard.id,
            payload: {
              version: board.version,
              title: values.title,
              description: values.description,
              priority: values.priority,
              dueDate: values.dueDate,
            },
          })
        }
        onDelete={() =>
          deleteCardMutation.mutate({
            listId: activeList.id,
            cardId: activeCard.id,
          })
        }
      />

      <AiSummaryPlaceholderDialog
        open={aiDialogOpen}
        boardTitle={board.title}
        taskCount={totalTasks}
        onClose={() => setAiDialogOpen(false)}
      />

      <Toast notice={notice} onDismiss={() => setNotice(null)} />
    </div>
  );
}
