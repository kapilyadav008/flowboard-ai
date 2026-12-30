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
  <main className="ml-56 p-8 min-h-screen">
    <div className="max-w-xl">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#boards">Boards</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Spring product launch</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <h1 className="font-semibold text-3xl tracking-tight mt-4">
        Spring product launch
      </h1>
      <div className="grid mt-8 gap-4 grid-cols-4">
        <section className="rounded-md bg-muted/60 border border-border flex p-3 flex-col gap-3 min-h-96">
          <div className="flex justify-between items-center gap-2">
            <h2 className="font-medium text-sm">To Do</h2>
            <span className="text-muted-foreground text-xs">4</span>
          </div>
          <Card size="sm" className="shadow-none bg-card border-border p-0">
            <CardContent className="p-3">
              <p className="font-medium text-sm">
                Confirm launch date with sales
              </p>
              <p className="text-muted-foreground text-xs mt-2">
                High · Jun 12
              </p>
            </CardContent>
          </Card>
          <Card size="sm" className="shadow-none bg-card border-border p-0">
            <CardContent className="p-3">
              <p className="font-medium text-sm">Write launch email</p>
              <p className="text-muted-foreground text-xs mt-2">Medium</p>
            </CardContent>
          </Card>
        </section>
        <section className="rounded-md bg-muted/60 border border-border flex p-3 flex-col gap-3 min-h-96">
          <div className="flex justify-between items-center gap-2">
            <h2 className="font-medium text-sm">In Progress</h2>
            <span className="text-muted-foreground text-xs">3</span>
          </div>
          <Card size="sm" className="shadow-none bg-card border-border p-0">
            <CardContent className="p-3">
              <p className="font-medium text-sm">Finalize pricing page</p>
              <p className="text-muted-foreground text-xs mt-2">
                High · Jun 11
              </p>
            </CardContent>
          </Card>
          <Card size="sm" className="shadow-none bg-card border-border p-0">
            <CardContent className="p-3">
              <p className="font-medium text-sm">QA signup flow</p>
              <p className="text-muted-foreground text-xs mt-2">
                Urgent · Jun 10
              </p>
            </CardContent>
          </Card>
        </section>
        <section className="rounded-md bg-muted/60 border border-border flex p-3 flex-col gap-3 min-h-96">
          <div className="flex justify-between items-center gap-2">
            <h2 className="font-medium text-sm">Review</h2>
            <span className="text-muted-foreground text-xs">2</span>
          </div>
          <Card
            size="sm"
            className="shadow-none bg-accent text-accent-foreground border-primary p-0"
          >
            <CardContent className="p-3">
              <p className="font-medium text-sm">Product announcement copy</p>
            </CardContent>
          </Card>
          <Card size="sm" className="shadow-none bg-card border-border p-0">
            <CardContent className="p-3">
              <p className="font-medium text-sm">Homepage hero visual</p>
              <p className="text-muted-foreground text-xs mt-2">Medium</p>
            </CardContent>
          </Card>
        </section>
        <section className="rounded-md bg-muted/60 border border-border flex p-3 flex-col gap-3 min-h-96">
          <div className="flex justify-between items-center gap-2">
            <h2 className="font-medium text-sm">Done</h2>
            <span className="text-muted-foreground text-xs">5</span>
          </div>
          <Card size="sm" className="shadow-none bg-card border-border p-0">
            <CardContent className="p-3">
              <p className="font-medium text-sm">Define launch goals</p>
              <p className="text-muted-foreground text-xs mt-2">Low</p>
            </CardContent>
          </Card>
          <Card size="sm" className="shadow-none bg-card border-border p-0">
            <CardContent className="p-3">
              <p className="font-medium text-sm">Choose campaign channels</p>
              <p className="text-muted-foreground text-xs mt-2">Medium</p>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  </main>
  <div aria-hidden="true" className="bg-foreground/20 fixed z-40 inset-0" />
  <aside className="shadow-sm bg-card text-card-foreground border-y-border border-r-border border-l border-l-border flex fixed z-50 inset-y-0 right-0 flex-col w-2/5">
    <header className="border-t-border border-r-border border-b border-b-border border-l-border flex px-6 py-4 justify-between items-center">
      <h2 className="font-semibold text-base">Task details</h2>
      <Button variant="ghost" size="icon" aria-label="Close task details">
        <X className="size-4" />
      </Button>
    </header>
    <div className="flex flex-col flex-1 min-h-0">
      <div className="px-6 py-5 flex-1 overflow-y-auto">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="task-title">Title</FieldLabel>
            <Input id="task-title" defaultValue="Product announcement copy" />
          </Field>
          <Field>
            <FieldLabel htmlFor="task-description">Description</FieldLabel>
            <Textarea
              id="task-description"
              rows={5}
              defaultValue="Shape the announcement around the faster setup flow and the new team handoff. Keep the first paragraph focused on the customer outcome."
            />
          </Field>
          <Field>
            <FieldLabel>Priority</FieldLabel>
            <Select
              defaultValue="High"
              items={[
                { value: "Low", label: "Low" },
                { value: "Medium", label: "Medium" },
                { value: "High", label: "High" },
                { value: "Urgent", label: "Urgent" },
              ]}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectList>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Urgent">Urgent</SelectItem>
                </SelectList>
              </SelectContent>
            </Select>
          </Field>
          <div className="grid gap-4 grid-cols-2">
            <Field>
              <FieldLabel htmlFor="task-due-date">Due date</FieldLabel>
              <Input id="task-due-date" type="date" defaultValue="2026-06-12" />
            </Field>
            <Field>
              <FieldLabel>List status</FieldLabel>
              <Select
                defaultValue="Review"
                items={[
                  { value: "To Do", label: "To Do" },
                  { value: "In Progress", label: "In Progress" },
                  { value: "Review", label: "Review" },
                  { value: "Done", label: "Done" },
                ]}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectList>
                    <SelectItem value="To Do">To Do</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Review">Review</SelectItem>
                    <SelectItem value="Done">Done</SelectItem>
                  </SelectList>
                </SelectContent>
              </Select>
            </Field>
          </div>
        </FieldGroup>
        <p className="text-muted-foreground text-sm hidden mt-4">Saved</p>
      </div>
      <footer className="border-x-border border-t border-t-border border-b-border flex p-6 justify-between items-center gap-3">
        <Button variant="destructive">Delete task</Button>
        <Button>Save changes</Button>
      </footer>
    </div>
    <div className="hidden p-6 flex-col justify-center items-center flex-1 gap-4">
      <h3 className="font-semibold text-lg">Task deleted</h3>
      <Button>Close</Button>
    </div>
    <AlertDialog size="sm" open={false} className="hidden">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this task?</AlertDialogTitle>
          <AlertDialogDescription>
            This removes Product announcement copy from this board.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button variant="destructive">Delete task</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </aside>
</div>;
