<div className="bg-background text-foreground w-full h-fit">
  <aside
    aria-label="FlowBoard AI sidebar"
    className="bg-sidebar border-y-border border-r border-r-border border-l-border flex fixed inset-y-0 left-0 px-4 py-5 flex-col w-56"
  >
    <div className="flex items-center gap-2">
      <span className="font-semibold text-foreground text-lg tracking-tight">
        flowboard
      </span>
      <span className="font-medium rounded-sm text-muted-foreground text-xs border border-border px-1.5 py-0.5">
        AI
      </span>
    </div>
    <nav className="flex mt-8 flex-col gap-1">
      <a
        href="#boards"
        aria-current="page"
        className="font-medium rounded-sm bg-primary text-primary-foreground text-sm flex px-3 py-2 items-center gap-3"
      >
        <LayoutDashboard className="size-4" />
        Boards
      </a>
    </nav>
    <div className="flex mt-auto px-1 justify-between items-center">
      <span className="text-muted-foreground text-xs">Guest workspace</span>
      <span className="font-medium rounded-sm text-muted-foreground text-xs border border-border px-2 py-0.5">
        Local
      </span>
    </div>
  </aside>
  <main className="ml-56 p-10 min-h-screen">
    <div className="mx-auto max-w-5xl">
      <p className="text-muted-foreground text-sm">Workspace</p>
      <div className="flex mt-3 justify-between items-center gap-6">
        <h1 className="font-semibold text-2xl tracking-tight">Your boards</h1>
        <Button className="shrink-0">
          <Plus className="size-4" />
          Create board
        </Button>
      </div>
      <p className="text-muted-foreground text-sm mt-6">3 boards · 33 tasks</p>
      <div className="mt-6">
        <a
          href="#spring-product-launch"
          className="rounded-sm bg-accent/50 border-t-border border-r-border border-b border-b-border border-l-border flex px-4 py-5 items-center gap-6"
        >
          <div className="flex-1 min-w-0">
            <h2 className="font-medium">Spring product launch</h2>
            <p className="text-muted-foreground text-sm mt-1">
              Release planning · Updated today
            </p>
            <div
              role="progressbar"
              aria-label="Spring product launch completion"
              aria-valuenow="36"
              aria-valuemin="0"
              aria-valuemax="100"
              className="rounded-full bg-muted mt-3 w-full h-1.5 max-w-md overflow-hidden"
            >
              <div className="rounded-full bg-primary w-[36%] h-full" />
            </div>
          </div>
          <div className="text-right text-sm flex items-center shrink-0 gap-6">
            <span className="text-muted-foreground">5 of 14 tasks</span>
            <span className="font-medium">36%</span>
          </div>
          <ChevronRight className="text-muted-foreground shrink-0 size-4" />
        </a>
        <a
          href="#website-refresh"
          className="border-t-border border-r-border border-b border-b-border border-l-border flex px-4 py-5 items-center gap-6"
        >
          <div className="flex-1 min-w-0">
            <h2 className="font-medium">Website refresh</h2>
            <p className="text-muted-foreground text-sm mt-1">
              Design and content · Updated yesterday
            </p>
            <div
              role="progressbar"
              aria-label="Website refresh completion"
              aria-valuenow="38"
              aria-valuemin="0"
              aria-valuemax="100"
              className="rounded-full bg-muted mt-3 w-full h-1.5 max-w-md overflow-hidden"
            >
              <div className="rounded-full bg-primary w-[38%] h-full" />
            </div>
          </div>
          <div className="text-right text-sm flex items-center shrink-0 gap-6">
            <span className="text-muted-foreground">3 of 8 tasks</span>
            <span className="font-medium">38%</span>
          </div>
          <ChevronRight className="text-muted-foreground shrink-0 size-4" />
        </a>
        <a
          href="#q2-content-calendar"
          className="border-t-border border-r-border border-b border-b-border border-l-border flex px-4 py-5 items-center gap-6"
        >
          <div className="flex-1 min-w-0">
            <h2 className="font-medium">Q2 content calendar</h2>
            <p className="text-muted-foreground text-sm mt-1">
              Campaign planning · Updated 2 days ago
            </p>
            <div
              role="progressbar"
              aria-label="Q2 content calendar completion"
              aria-valuenow="64"
              aria-valuemin="0"
              aria-valuemax="100"
              className="rounded-full bg-muted mt-3 w-full h-1.5 max-w-md overflow-hidden"
            >
              <div className="rounded-full bg-primary w-[64%] h-full" />
            </div>
          </div>
          <div className="text-right text-sm flex items-center shrink-0 gap-6">
            <span className="text-muted-foreground">7 of 11 tasks</span>
            <span className="font-medium">64%</span>
          </div>
          <ChevronRight className="text-muted-foreground shrink-0 size-4" />
        </a>
      </div>
    </div>
  </main>
</div>;
