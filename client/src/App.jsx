import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient.js';
import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext.jsx';
import { AppLayout } from './components/layout/AppLayout.jsx';
import { Button } from './components/ui/Button.jsx';
import { BoardsOverviewPage } from './pages/BoardsOverviewPage.jsx';
import { BoardDetailPage } from './pages/BoardDetailPage.jsx';

function WorkspaceGate({ children }) {
  const { status, error, retry } = useWorkspace();

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="text-center">
          <div className="inline-flex items-center gap-2">
            <span className="text-lg font-semibold tracking-tight">flowboard</span>
            <span className="rounded-sm border border-border px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
              AI
            </span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">Preparing your workspace...</p>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="max-w-sm rounded-md border border-border bg-card p-6 text-center shadow-2xs">
          <h1 className="text-base font-semibold text-foreground">Workspace unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {error?.message || 'Could not connect to the FlowBoard AI server.'}
          </p>
          <Button size="sm" className="mt-4" onClick={retry}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return children;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WorkspaceProvider>
        <BrowserRouter>
          <WorkspaceGate>
            <Routes>
              <Route element={<AppLayout />}>
                <Route path="/" element={<BoardsOverviewPage />} />
                <Route path="/boards/:boardId" element={<BoardDetailPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </WorkspaceGate>
        </BrowserRouter>
      </WorkspaceProvider>
    </QueryClientProvider>
  );
}

export default App;
