import { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { LayoutDashboard, Menu, X } from 'lucide-react';
import { fetchBoards } from '../../api/boardsApi.js';
import { useWorkspace } from '../../context/WorkspaceContext.jsx';
import { Button } from '../ui/Button.jsx';

export function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { status } = useWorkspace();

  const { data: boards = [] } = useQuery({
    queryKey: ['boards'],
    queryFn: fetchBoards,
    enabled: status === 'ready',
  });

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const isBoardsIndex = location.pathname === '/';

  const sidebarContent = (
    <div className="flex h-full flex-col px-4 py-5">
      <div className="flex items-center justify-between gap-2">
        <Link to="/" className="flex items-center gap-2 rounded-sm">
          <span className="text-lg font-semibold tracking-tight text-foreground">
            flowboard
          </span>
          <span className="rounded-sm border border-border px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
            AI
          </span>
        </Link>
        <Button
          variant="ghost"
          size="iconSm"
          className="md:hidden"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuOpen(false)}
        >
          <X className="size-4" />
        </Button>
      </div>

      <nav aria-label="FlowBoard AI navigation" className="mt-8 flex flex-col gap-1">
        <Link
          to="/"
          aria-current={isBoardsIndex ? 'page' : undefined}
          className={`flex items-center gap-3 rounded-sm px-3 py-2 text-sm font-medium transition-colors ${
            isBoardsIndex
              ? 'bg-primary text-primary-foreground'
              : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
          }`}
        >
          <LayoutDashboard className="size-4 shrink-0" />
          Boards
        </Link>

        {boards.length > 0 && (
          <div className="mt-4 flex flex-col gap-0.5">
            <p className="px-3 pb-1 text-xs font-medium text-muted-foreground">Recent</p>
            {boards.slice(0, 8).map((board) => (
              <NavLink
                key={board.id}
                to={`/boards/${board.id}`}
                className={({ isActive }) =>
                  `truncate rounded-sm px-3 py-1.5 text-sm transition-colors ${
                    isActive
                      ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                  }`
                }
              >
                {board.title}
              </NavLink>
            ))}
          </div>
        )}
      </nav>

      <div className="mt-auto flex items-center justify-between px-1 pt-6">
        <span className="text-xs text-muted-foreground">Guest workspace</span>
        <span className="rounded-sm border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground">
          Local
        </span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside
        aria-label="FlowBoard AI sidebar"
        className="fixed inset-y-0 left-0 z-30 hidden w-56 border-r border-sidebar-border bg-sidebar md:block"
      >
        {sidebarContent}
      </aside>

      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-sidebar px-4 md:hidden">
        <div className="flex items-center gap-2.5">
          <Button
            variant="ghost"
            size="iconSm"
            aria-label="Open navigation menu"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu className="size-4" />
          </Button>
          <Link to="/" className="flex items-center gap-1.5">
            <span className="text-base font-semibold tracking-tight">flowboard</span>
            <span className="rounded-sm border border-border px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              AI
            </span>
          </Link>
        </div>
        <span className="rounded-sm border border-border px-2 py-0.5 text-xs text-muted-foreground">
          Guest
        </span>
      </header>

      {/* Mobile slide-over sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-foreground/25"
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-10 w-64 border-r border-sidebar-border bg-sidebar shadow-sm">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main content */}
      <main className="min-h-[calc(100vh-3.5rem)] min-w-0 md:ml-56 md:min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}
