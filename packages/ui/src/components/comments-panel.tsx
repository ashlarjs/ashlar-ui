import { SegmentedControl } from "./segmented-control";
import { Textarea } from "./textarea";
import { Button } from "./button";
import { createSignal, createMemo, Show, For } from "solid-js";
import type { JSX } from "@solidjs/web";

export type CommentFilter = "all" | "open" | "resolved" | "commands";
export type CommandStatus = "idle" | "running" | "applied" | "failed";

export interface CommentCommand {
  raw: string;
  target?: string;
  status: CommandStatus;
  summary?: string;
}

export interface CommentItem {
  id: string;
  author: string;
  role?: string;
  timestamp: string;
  anchor?: string;
  body: string;
  command?: CommentCommand;
  resolved: boolean;
}

export interface CommentsPanelLabels {
  title: string;
  openCount: string;
  filterAll: string;
  filterOpen: string;
  filterResolved: string;
  filterCommands: string;
  resolvedBadge: string;
  resolveAction: string;
  reopenAction: string;
  runCommand: string;
  runningCommand: string;
  rerunCommand: string;
  appliedBadge: string;
  failedBadge: string;
  emptyState: string;
  composerPlaceholder: string;
  insertEditAction: string;
  commandDetected: string;
  submitAction: string;
  anchorPrefix: string;
}

export interface CommentsPanelProps {
  comments: CommentItem[];
  filter?: CommentFilter;
  activeAnchor?: string;
  labels?: Partial<CommentsPanelLabels>;
  class?: string;
  onFilterChange?: (filter: CommentFilter) => void;
  onRunCommand?: (commentId: string, command: string) => void;
  onToggleResolve?: (commentId: string, resolved: boolean) => void;
  onSubmit?: (body: string, isCommand: boolean) => void;
}

const DEFAULT_LABELS: CommentsPanelLabels = {
  title: "Comments",
  openCount: "open",
  filterAll: "All",
  filterOpen: "Open",
  filterResolved: "Resolved",
  filterCommands: "/edit",
  resolvedBadge: "Resolved",
  resolveAction: "Resolve",
  reopenAction: "Reopen",
  runCommand: "Run /edit",
  runningCommand: "Running…",
  rerunCommand: "Re-run",
  appliedBadge: "Applied",
  failedBadge: "Failed",
  emptyState: "No comments in this view.",
  composerPlaceholder: "Add a comment or start with /edit …",
  insertEditAction: "/edit",
  commandDetected: "Runnable command",
  submitAction: "Post",
  anchorPrefix: "Target",
};

function parseEditCommand(body: string): string | null {
  const match = body.match(/(?:^|\n)(\/edit\s+[^\n]+)/i);
  return match ? match[1].trim() : null;
}

function resolveCommand(item: CommentItem): CommentCommand | null {
  if (item.command) return item.command;
  const raw = parseEditCommand(item.body);
  return raw ? { raw, status: "idle" } : null;
}

export function CommentsPanel(props: CommentsPanelProps): JSX.Element {
  const [localFilter, setLocalFilter] = createSignal<CommentFilter>("all");
  const [draft, setDraft] = createSignal("");

  const t = createMemo(() => ({ ...DEFAULT_LABELS, ...props.labels }));
  const activeFilter = createMemo(() => props.filter ?? localFilter());

  const counts = createMemo(() => {
    let open = 0;
    let resolved = 0;
    let commands = 0;
    for (const c of props.comments) {
      if (c.resolved) resolved += 1;
      else open += 1;
      if (resolveCommand(c)) commands += 1;
    }
    return { all: props.comments.length, open, resolved, commands };
  });

  const visibleComments = createMemo(() => {
    const mode = activeFilter();
    return props.comments.filter((c) => {
      if (mode === "open") return !c.resolved;
      if (mode === "resolved") return c.resolved;
      if (mode === "commands") return resolveCommand(c) !== null;
      return true;
    });
  });

  const draftIsCommand = createMemo(() => parseEditCommand(draft()) !== null);

  const selectFilter = (next: CommentFilter) => {
    if (props.filter === undefined) setLocalFilter(next);
    props.onFilterChange?.(next);
  };

  const submitDraft = () => {
    const text = draft().trim();
    if (!text) return;
    props.onSubmit?.(text, parseEditCommand(text) !== null);
    setDraft("");
  };

  const filterTabs = createMemo((): Array<{ id: CommentFilter; label: string; count: number }> => {
    const c = counts();
    return [
      { id: "all", label: t().filterAll, count: c.all },
      { id: "open", label: t().filterOpen, count: c.open },
      { id: "resolved", label: t().filterResolved, count: c.resolved },
      { id: "commands", label: t().filterCommands, count: c.commands },
    ];
  });

  return (
    <section
      data-visualization=""
      class={`flex flex-col rounded-xl border border-border/60 bg-card shadow-sm text-foreground ${props.class ?? ""}`}
    >
      <header class="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2.5">
        <div class="flex items-baseline gap-2">
          <h2 class="text-ui font-semibold text-foreground">{t().title}</h2>
          <span class="text-ui-sm tabular-nums text-muted-foreground">
            {counts().open} {t().openCount}
          </span>
        </div>
        <SegmentedControl
          size="sm"
          pill={false}
          ariaLabel={t().title}
          value={activeFilter()}
          options={filterTabs().map((tab) => ({
            value: tab.id,
            label: `${tab.label} ${tab.count}`,
          }))}
          onChange={(v) => selectFilter(v)}
        />
      </header>
      <div class="divide-y divide-border overflow-y-auto max-h-96">
        <Show
          when={visibleComments().length > 0}
          fallback={
            <p class="px-3 py-6 text-center text-ui-sm text-muted-foreground">{t().emptyState}</p>
          }
        >
          <For each={visibleComments()}>
            {(item, index) => {
              const cmd = () => resolveCommand(item);
              return (
                <article
                  data-index={index()}
                  class={`flex flex-col gap-2 px-3 py-2.5 ${item.resolved ? "opacity-70" : ""}`}
                >
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-1.5 min-w-0">
                      <span class="text-ui-sm font-semibold text-foreground truncate">
                        {item.author}
                      </span>
                      <Show when={item.role}>
                        <span class="text-ui-sm text-muted-foreground">{item.role}</span>
                      </Show>
                      <Show when={item.anchor}>
                        <span class="rounded-lg bg-muted px-1.5 py-0.5 text-ui-sm text-muted-foreground">
                          {item.anchor}
                        </span>
                      </Show>
                      <time class="text-ui-sm tabular-nums text-muted-foreground">
                        {item.timestamp}
                      </time>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                      <Show when={item.resolved}>
                        <span class="text-ui-sm font-medium text-success-text">
                          ✓ {t().resolvedBadge}
                        </span>
                      </Show>
                      <Button
                        size="sm"
                        variant="ghost"
                        type="button"
                        aria-pressed={item.resolved ? "true" : "false"}
                        onClick={() => props.onToggleResolve?.(item.id, !item.resolved)}
                      >
                        {item.resolved ? t().reopenAction : t().resolveAction}
                      </Button>
                    </div>
                  </div>
                  <p class="text-ui text-foreground whitespace-pre-wrap break-words">{item.body}</p>
                  <Show when={cmd()}>
                    {(command) => (
                      <div class="flex flex-col gap-1.5 rounded-lg border border-border bg-muted p-2">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                          <code class="text-ui-sm font-mono text-foreground break-all">
                            {command().raw}
                          </code>
                          <Button
                            size="sm"
                            variant="outline"
                            type="button"
                            disabled={command().status === "running"}
                            onClick={() => props.onRunCommand?.(item.id, command().raw)}
                            class={`shrink-0 rounded-lg px-2.5 py-1 text-ui-sm font-medium outline-none focus-key:underline disabled:opacity-50 ${command().status === "idle" ? "bg-primary text-primary-foreground" : "border border-border bg-card text-foreground"}`}
                          >
                            {command().status === "running"
                              ? t().runningCommand
                              : command().status === "idle"
                                ? t().runCommand
                                : t().rerunCommand}
                          </Button>
                        </div>
                        <Show
                          when={
                            command().target || command().summary || command().status !== "idle"
                          }
                        >
                          <div class="flex flex-wrap items-center gap-2 text-ui-sm">
                            <Show when={command().status === "applied"}>
                              <span class="font-medium text-success-text">
                                ✓ {t().appliedBadge}
                              </span>
                            </Show>
                            <Show when={command().status === "failed"}>
                              <span class="font-medium text-destructive-text">
                                ! {t().failedBadge}
                              </span>
                            </Show>
                            <Show when={command().target}>
                              <span class="text-muted-foreground">{command().target}</span>
                            </Show>
                            <Show when={command().summary}>
                              <span class="text-muted-foreground">{command().summary}</span>
                            </Show>
                          </div>
                        </Show>
                      </div>
                    )}
                  </Show>
                </article>
              );
            }}
          </For>
        </Show>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitDraft();
        }}
        class="flex flex-col gap-2 border-t border-border bg-muted p-3 rounded-b-lg"
      >
        <div class="flex flex-wrap items-center justify-between gap-2 text-ui-sm">
          <div class="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              type="button"
              onClick={() =>
                setDraft((prev) => (prev.startsWith("/edit ") ? prev : `/edit ${prev}`))
              }
            >
              {t().insertEditAction}
            </Button>
            <Show when={props.activeAnchor}>
              <span class="text-muted-foreground">
                {t().anchorPrefix}: {props.activeAnchor}
              </span>
            </Show>
          </div>
          <Show when={draftIsCommand()}>
            <span class="font-medium text-success-text">{t().commandDetected}</span>
          </Show>
        </div>
        <div class="flex items-end gap-2">
          <Textarea
            rows={2}
            value={draft()}
            placeholder={t().composerPlaceholder}
            onInput={(e) => setDraft(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submitDraft();
              }
            }}
            class="min-w-0 flex-1 resize-none rounded-lg border border-border bg-card px-2.5 py-1.5 text-ui text-foreground placeholder:text-muted-foreground outline-none focus-key:underline"
          />
          <Button
            size="sm"
            variant="default"
            type="submit"
            disabled={!draft().trim()}
            class="shrink-0"
          >
            {t().submitAction}
          </Button>
        </div>
      </form>
    </section>
  );
}
