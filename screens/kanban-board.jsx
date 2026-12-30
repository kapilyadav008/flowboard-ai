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
  <main className="ml-56 min-w-0 min-h-screen">
    <div className="p-6">
      <Breadcrumb>
        <BreadcrumbList className="text-xs">
          <BreadcrumbItem>
            <BreadcrumbLink href="#boards">Boards</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator>/</BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbPage>Spring product launch</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <header className="flex mt-4 items-center gap-4">
        <h1 className="font-semibold text-2xl tracking-tight">
          Spring product launch
        </h1>
        <p className="text-muted-foreground text-sm">14 tasks · 5 done (36%)</p>
        <div className="flex ml-auto items-center gap-2">
          <Button variant="outline" size="sm">
            <Sparkles className="size-4" />
            AI Summary
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Board menu">
            <Ellipsis className="size-4" />
          </Button>
        </div>
      </header>
      <Separator className="my-4" />
      <div className="overflow-x-auto">
        <div className="flex items-start gap-3 w-max">
          <section
            aria-label="To Do, 4 tasks"
            className="rounded-md bg-muted border border-border flex p-2 flex-col shrink-0 gap-2 w-52"
          >
            <header className="flex p-1 justify-between items-center">
              <div className="flex items-center gap-2">
                <h2 className="font-medium text-sm">To Do</h2>
                <span className="text-muted-foreground text-xs">4</span>
              </div>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="To Do list menu"
              >
                <Ellipsis className="size-4" />
              </Button>
            </header>
            <div className="flex flex-col gap-2">
              <Card
                size="sm"
                className="shadow-2xs rounded-md bg-card border border-border p-2"
              >
                <CardContent className="flex p-0 gap-2">
                  <GripVertical className="text-muted-foreground mt-0.5 shrink-0 size-4" />
                  <div className="min-w-0">
                    <p className="font-medium text-sm leading-5">
                      Confirm launch date with sales
                    </p>
                    <div className="text-muted-foreground text-xs flex mt-2 items-center gap-2">
                      <span>High</span>
                      <span>Jun 12</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card
                size="sm"
                className="shadow-2xs rounded-md bg-card border border-border p-2"
              >
                <CardContent className="flex p-0 gap-2">
                  <GripVertical className="text-muted-foreground mt-0.5 shrink-0 size-4" />
                  <div className="min-w-0">
                    <p className="font-medium text-sm leading-5">
                      Write launch email
                    </p>
                    <div className="text-muted-foreground text-xs flex mt-2 items-center gap-2">
                      <span>Medium</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card
                size="sm"
                className="shadow-2xs rounded-md bg-card border border-border p-2"
              >
                <CardContent className="flex p-0 gap-2">
                  <GripVertical className="text-muted-foreground mt-0.5 shrink-0 size-4" />
                  <div className="min-w-0">
                    <p className="font-medium text-sm leading-5">
                      Prepare demo environment
                    </p>
                    <div className="text-muted-foreground text-xs flex mt-2 items-center gap-2">
                      <span>Medium</span>
                      <span>Jun 14</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card
                size="sm"
                className="shadow-2xs rounded-md bg-card border border-border p-2"
              >
                <CardContent className="flex p-0 gap-2">
                  <GripVertical className="text-muted-foreground mt-0.5 shrink-0 size-4" />
                  <div className="min-w-0">
                    <p className="font-medium text-sm leading-5">
                      Draft release notes
                    </p>
                    <div className="text-muted-foreground text-xs flex mt-2 items-center gap-2">
                      <span>Low</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground justify-start"
            >
              <Plus className="size-4" />
              Add card
            </Button>
          </section>
          <section
            aria-label="In Progress, 3 tasks"
            className="rounded-md bg-secondary border border-border flex p-2 flex-col shrink-0 gap-2 w-52"
          >
            <header className="flex p-1 justify-between items-center">
              <div className="flex items-center gap-2">
                <h2 className="font-medium text-sm">In Progress</h2>
                <span className="text-muted-foreground text-xs">3</span>
              </div>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="In Progress list menu"
              >
                <Ellipsis className="size-4" />
              </Button>
            </header>
            <div className="flex flex-col gap-2">
              <Card
                size="sm"
                className="shadow-2xs rounded-md bg-card border border-border p-2"
              >
                <CardContent className="flex p-0 gap-2">
                  <GripVertical className="text-muted-foreground mt-0.5 shrink-0 size-4" />
                  <div className="min-w-0">
                    <p className="font-medium text-sm leading-5">
                      Finalize pricing page
                    </p>
                    <div className="text-muted-foreground text-xs flex mt-2 items-center gap-2">
                      <span>High</span>
                      <span>Jun 11</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card
                size="sm"
                className="shadow-2xs rounded-md bg-card border border-border p-2"
              >
                <CardContent className="flex p-0 gap-2">
                  <GripVertical className="text-muted-foreground mt-0.5 shrink-0 size-4" />
                  <div className="min-w-0">
                    <p className="font-medium text-sm leading-5">
                      QA signup flow
                    </p>
                    <div className="text-muted-foreground text-xs flex mt-2 items-center gap-2">
                      <span>Urgent</span>
                      <span>Jun 10</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card
                size="sm"
                className="shadow-2xs rounded-md bg-card border border-border p-2"
              >
                <CardContent className="flex p-0 gap-2">
                  <GripVertical className="text-muted-foreground mt-0.5 shrink-0 size-4" />
                  <div className="min-w-0">
                    <p className="font-medium text-sm leading-5">
                      Build launch checklist
                    </p>
                    <div className="text-muted-foreground text-xs flex mt-2 items-center gap-2">
                      <span>Medium</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground justify-start"
            >
              <Plus className="size-4" />
              Add card
            </Button>
          </section>
          <section
            aria-label="Review, 2 tasks"
            className="rounded-md bg-muted border border-border flex p-2 flex-col shrink-0 gap-2 w-52"
          >
            <header className="flex p-1 justify-between items-center">
              <div className="flex items-center gap-2">
                <h2 className="font-medium text-sm">Review</h2>
                <span className="text-muted-foreground text-xs">2</span>
              </div>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Review list menu"
              >
                <Ellipsis className="size-4" />
              </Button>
            </header>
            <div className="flex flex-col gap-2">
              <a
                href="#task-detail"
                aria-label="Open task details: Product announcement copy"
                className="rounded-md block focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <Card
                  size="sm"
                  className="shadow-2xs rounded-md bg-card border border-border p-2 hover:bg-accent hover:border-primary"
                >
                  <CardContent className="flex p-0 gap-2">
                    <GripVertical className="text-muted-foreground mt-0.5 shrink-0 size-4" />
                    <div className="min-w-0">
                      <p className="font-medium text-sm leading-5">
                        Product announcement copy
                      </p>
                      <div className="text-muted-foreground text-xs flex mt-2 items-center gap-2">
                        <span>High</span>
                        <span>Jun 12</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </a>
              <Card
                size="sm"
                className="shadow-2xs rounded-md bg-card border border-border p-2"
              >
                <CardContent className="flex p-0 gap-2">
                  <GripVertical className="text-muted-foreground mt-0.5 shrink-0 size-4" />
                  <div className="min-w-0">
                    <p className="font-medium text-sm leading-5">
                      Homepage hero visual
                    </p>
                    <div className="text-muted-foreground text-xs flex mt-2 items-center gap-2">
                      <span>Medium</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground justify-start"
            >
              <Plus className="size-4" />
              Add card
            </Button>
          </section>
          <section
            aria-label="Done, 5 tasks"
            className="rounded-md bg-secondary border border-border flex p-2 flex-col shrink-0 gap-2 w-52"
          >
            <header className="flex p-1 justify-between items-center">
              <div className="flex items-center gap-2">
                <h2 className="font-medium text-sm">Done</h2>
                <span className="text-muted-foreground text-xs">5</span>
              </div>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Done list menu"
              >
                <Ellipsis className="size-4" />
              </Button>
            </header>
            <div className="flex flex-col gap-2">
              <Card
                size="sm"
                className="shadow-2xs rounded-md bg-card border border-border p-2"
              >
                <CardContent className="flex p-0 gap-2">
                  <GripVertical className="text-muted-foreground mt-0.5 shrink-0 size-4" />
                  <div className="min-w-0">
                    <p className="font-medium text-sm leading-5">
                      Define launch goals
                    </p>
                    <div className="text-muted-foreground text-xs flex mt-2 items-center gap-2">
                      <span>Low</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card
                size="sm"
                className="shadow-2xs rounded-md bg-card border border-border p-2"
              >
                <CardContent className="flex p-0 gap-2">
                  <GripVertical className="text-muted-foreground mt-0.5 shrink-0 size-4" />
                  <div className="min-w-0">
                    <p className="font-medium text-sm leading-5">
                      Choose campaign channels
                    </p>
                    <div className="text-muted-foreground text-xs flex mt-2 items-center gap-2">
                      <span>Medium</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card
                size="sm"
                className="shadow-2xs rounded-md bg-card border border-border p-2"
              >
                <CardContent className="flex p-0 gap-2">
                  <GripVertical className="text-muted-foreground mt-0.5 shrink-0 size-4" />
                  <div className="min-w-0">
                    <p className="font-medium text-sm leading-5">
                      Brief customer support
                    </p>
                    <div className="text-muted-foreground text-xs flex mt-2 items-center gap-2">
                      <span>Low</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card
                size="sm"
                className="shadow-2xs rounded-md bg-card border border-border p-2"
              >
                <CardContent className="flex p-0 gap-2">
                  <GripVertical className="text-muted-foreground mt-0.5 shrink-0 size-4" />
                  <div className="min-w-0">
                    <p className="font-medium text-sm leading-5">
                      Create beta feedback form
                    </p>
                    <div className="text-muted-foreground text-xs flex mt-2 items-center gap-2">
                      <span>Low</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card
                size="sm"
                className="shadow-2xs rounded-md bg-card border border-border p-2"
              >
                <CardContent className="flex p-0 gap-2">
                  <GripVertical className="text-muted-foreground mt-0.5 shrink-0 size-4" />
                  <div className="min-w-0">
                    <p className="font-medium text-sm leading-5">
                      Set up analytics events
                    </p>
                    <div className="text-muted-foreground text-xs flex mt-2 items-center gap-2">
                      <span>Medium</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground justify-start"
            >
              <Plus className="size-4" />
              Add card
            </Button>
          </section>
          <Button variant="outline" size="sm" className="mt-2 shrink-0">
            <Plus className="size-4" />
            Add list
          </Button>
        </div>
      </div>
    </div>
  </main>
  <Dialog open={false}>
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>Spring product launch summary</DialogTitle>
        <DialogDescription>
          Board snapshot · based on 14 tasks
        </DialogDescription>
      </DialogHeader>
      <div className="flex flex-col gap-4">
        <p className="text-sm leading-6">
          5 of 14 tasks are complete (36%). Three are in progress and two are in
          review.
        </p>
        <div className="border-y-primary border-r-primary border-l-2 border-l-primary pl-4">
          <h3 className="font-medium text-sm">Needs attention</h3>
          <p className="text-muted-foreground text-sm mt-1">
            QA signup flow is due Jun 10, followed by Finalize pricing page on
            Jun 11 and Confirm launch date with sales on Jun 12.
          </p>
        </div>
        <div>
          <h3 className="font-medium text-sm">Suggested next step</h3>
          <p className="text-muted-foreground text-sm mt-1">
            Clear the signup-flow QA and pricing-page review before the launch
            date is confirmed.
          </p>
        </div>
        <p className="text-muted-foreground text-xs">
          Example summary from this board’s sample tasks.
        </p>
      </div>
      <div className="flex justify-end">
        <Button>Close summary</Button>
      </div>
    </DialogContent>
  </Dialog>
</div>;
