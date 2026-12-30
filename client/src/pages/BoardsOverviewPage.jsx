import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, LayoutDashboard } from 'lucide-react';
import {
  fetchBoards,
  createBoard,
  updateBoard,
  deleteBoard,
} from '../api/boardsApi.js';
import { getBoardStats } from '../lib/format.js';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { Toast } from '../components/ui/Toast.jsx';
import { BoardFormDialog } from '../components/boards/BoardFormDialog.jsx';
import { BoardRow } from '../components/boards/BoardRow.jsx';

export function BoardsOverviewPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { status: workspaceStatus } = useWorkspace();

  const [createOpen, setCreateOpen] = useState(false);
  const [editingBoard, setEditingBoard] = useState(null);
  const [deletingBoard, setDeletingBoard] = useState(null);
  const [notice, setNotice] = useState(null);

  const showNotice = useCallback((type, message) => {
    setNotice({ type, message });
  }, []);

  const {
    data: boards = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['boards'],
    queryFn: fetchBoards,
    enabled: workspaceStatus === 'ready',
  });

  const handleMutationError = useCallback(
    (err, fallback) => {
      if (err?.code === 'VERSION_CONFLICT') {
        queryClient.invalidateQueries({ queryKey: ['boards'] });
        showNotice('error', 'This board was updated elsewhere. We refreshed your boards — please try again.');
        return;
      }
      showNotice('error', err?.message || fallback);
    },
    [queryClient, showNotice]
  );

  const createMutation = useMutation({
    mutationFn: createBoard,
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['boards'] });
      setCreateOpen(false);
      navigate(`/boards/${created.id}`);
    },
    onError: (err) => handleMutationError(err, 'Could not create board.'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ boardId, payload }) => updateBoard(boardId, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(['board', updated.id], updated);
      queryClient.invalidateQueries({ queryKey: ['boards'] });
      setEditingBoard(null);
      showNotice('success', 'Board updated.');
    },
    onError: (err) => {
      if (err?.code === 'VERSION_CONFLICT') {
        setEditingBoard(null);
      }
      handleMutationError(err, 'Could not update board.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: ({ boardId, version }) => deleteBoard(boardId, version),
    onSuccess: (_, variables) => {
      queryClient.removeQueries({ queryKey: ['board', variables.boardId] });
      queryClient.invalidateQueries({ queryKey: ['boards'] });
      setDeletingBoard(null);
      showNotice('success', 'Board deleted.');
    },
    onError: (err) => {
      if (err?.code === 'VERSION_CONFLICT') {
        setDeletingBoard(null);
      }
      handleMutationError(err, 'Could not delete board.');
    },
  });

  const totalTasks = boards.reduce((sum, b) => sum + getBoardStats(b).totalTasks, 0);

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 sm:px-10 sm:py-10">
      <p className="text-sm text-muted-foreground">Workspace</p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Your boards</h1>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="size-4" />
          Create board
        </Button>
      </div>

      {!isLoading && !isError && (
        <p className="mt-6 text-sm text-muted-foreground">
          {boards.length} {boards.length === 1 ? 'board' : 'boards'} · {totalTasks}{' '}
          {totalTasks === 1 ? 'task' : 'tasks'}
        </p>
      )}

      <div className="mt-6">
        {isLoading && (
          <div className="divide-y divide-border" aria-busy="true" aria-label="Loading boards">
            {[0, 1, 2].map((i) => (
              <div key={i} className="px-4 py-5">
                <div className="h-4 w-48 animate-pulse rounded-sm bg-muted" />
                <div className="mt-2 h-3.5 w-64 animate-pulse rounded-sm bg-muted" />
                <div className="mt-3 h-1.5 w-full max-w-md animate-pulse rounded-full bg-muted" />
              </div>
            ))}
          </div>
        )}

        {isError && (
          <div
            role="alert"
            className="rounded-md border border-destructive/25 bg-card p-6 text-center"
          >
            <p className="text-sm font-medium text-foreground">Failed to load boards</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {error?.message || 'Something went wrong while fetching your workspace boards.'}
            </p>
            <Button variant="outline" size="sm" className="mt-4" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        )}

        {!isLoading && !isError && boards.length === 0 && (
          <div className="rounded-md border border-border bg-card px-6 py-12 text-center">
            <LayoutDashboard className="mx-auto size-8 text-muted-foreground/70" />
            <h2 className="mt-3 text-base font-medium text-foreground">No boards yet</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Create your first board to start organizing tasks into lists.
            </p>
            <Button className="mt-5" onClick={() => setCreateOpen(true)}>
              <Plus className="size-4" />
              Create board
            </Button>
          </div>
        )}

        {!isLoading && !isError && boards.length > 0 && (
          <div>
            {boards.map((board, idx) => (
              <BoardRow
                key={board.id}
                board={board}
                highlighted={idx === 0}
                onRename={setEditingBoard}
                onDelete={setDeletingBoard}
              />
            ))}
          </div>
        )}
      </div>

      <BoardFormDialog
        open={createOpen}
        mode="create"
        isPending={createMutation.isPending}
        errorMessage={createMutation.error?.message || ''}
        onClose={() => {
          createMutation.reset();
          setCreateOpen(false);
        }}
        onSubmit={(values) => createMutation.mutate(values)}
      />

      <BoardFormDialog
        open={Boolean(editingBoard)}
        mode="edit"
        initialTitle={editingBoard?.title || ''}
        initialDescription={editingBoard?.description || ''}
        isPending={updateMutation.isPending}
        errorMessage={updateMutation.error?.message || ''}
        onClose={() => {
          updateMutation.reset();
          setEditingBoard(null);
        }}
        onSubmit={(values) =>
          updateMutation.mutate({
            boardId: editingBoard.id,
            payload: {
              version: editingBoard.version,
              title: values.title,
              description: values.description,
            },
          })
        }
      />

      <ConfirmDialog
        open={Boolean(deletingBoard)}
        title="Delete this board?"
        description={`This permanently removes "${deletingBoard?.title}" and all of its lists and tasks.`}
        confirmLabel="Delete board"
        isPending={deleteMutation.isPending}
        onClose={() => setDeletingBoard(null)}
        onConfirm={() =>
          deleteMutation.mutate({
            boardId: deletingBoard.id,
            version: deletingBoard.version,
          })
        }
      />

      <Toast notice={notice} onDismiss={() => setNotice(null)} />
    </div>
  );
}
