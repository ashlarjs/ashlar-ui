import { createSignal, onCleanup } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  CommentsPanel,
  type CommentFilter,
  type CommentItem,
} from "@ashlar-ui/ui/components/comments-panel";

const INITIAL_COMMENTS: CommentItem[] = [
  {
    id: "c1",
    author: "Maya Lin",
    role: "Design",
    timestamp: "10:14",
    anchor: "Hero §1",
    body: "Tighten the opening headline so the main verb lands in the first four words.\n/edit shorten hero headline to <= 7 words and lead with action verb",
    command: {
      raw: "/edit shorten hero headline to <= 7 words and lead with action verb",
      target: "Hero §1",
      status: "idle",
    },
    resolved: false,
  },
  {
    id: "c2",
    author: "Kenji Sato",
    role: "Eng",
    timestamp: "10:28",
    anchor: "Pricing table",
    body: "/edit align monthly and annual totals using tabular numerals",
    command: {
      raw: "/edit align monthly and annual totals using tabular numerals",
      target: "Pricing table",
      status: "applied",
      summary: "Updated 4 price cells with tabular-nums",
    },
    resolved: false,
  },
  {
    id: "c3",
    author: "Clara Chow",
    role: "PM",
    timestamp: "09:42",
    anchor: "Footer",
    body: "Verified regional tax note matches Q4 compliance copy.",
    resolved: true,
  },
];

export default function CommentsPanelDemo(): JSX.Element {
  const [comments, setComments] = createSignal<CommentItem[]>(INITIAL_COMMENTS);
  const [filter, setFilter] = createSignal<CommentFilter>("all");
  const timers = new Set<ReturnType<typeof setTimeout>>();

  onCleanup(() => {
    for (const id of timers) clearTimeout(id);
    timers.clear();
  });

  const handleRunCommand = (commentId: string, raw: string) => {
    setComments((prev) =>
      prev.map((item) =>
        item.id === commentId
          ? { ...item, command: { raw, target: item.anchor ?? "Document", status: "running" } }
          : item,
      ),
    );
    const timer = setTimeout(() => {
      timers.delete(timer);
      setComments((prev) =>
        prev.map((item) =>
          item.id === commentId
            ? {
                ...item,
                command: {
                  raw,
                  target: item.anchor ?? "Document",
                  status: "applied",
                  summary: "Applied draft revision without conflicts",
                },
              }
            : item,
        ),
      );
    }, 550);
    timers.add(timer);
  };

  const handleToggleResolve = (commentId: string, resolved: boolean) => {
    setComments((prev) =>
      prev.map((item) => (item.id === commentId ? { ...item, resolved } : item)),
    );
  };

  const handleSubmit = (body: string, isCommand: boolean) => {
    const id = `c-${Date.now()}`;
    const rawCmd = isCommand ? body.match(/(?:^|\n)(\/edit\s+[^\n]+)/i)?.[1]?.trim() : undefined;
    const next: CommentItem = {
      id,
      author: "You",
      role: "Editor",
      timestamp: "Just now",
      anchor: "Hero §1",
      body,
      command: rawCmd ? { raw: rawCmd, target: "Hero §1", status: "idle" } : undefined,
      resolved: false,
    };
    setComments((prev) => [next, ...prev]);
  };

  return (
    <div class="w-full min-w-0 mx-auto max-w-xl p-4">
      <CommentsPanel
        comments={comments()}
        filter={filter()}
        activeAnchor="Hero §1"
        onFilterChange={setFilter}
        onRunCommand={handleRunCommand}
        onToggleResolve={handleToggleResolve}
        onSubmit={handleSubmit}
        labels={{
          title: "Review comments",
          openCount: "open",
          filterAll: "All",
          filterOpen: "Open",
          filterResolved: "Resolved",
          filterCommands: "/edit",
          resolvedBadge: "Resolved",
          resolveAction: "Resolve",
          reopenAction: "Reopen",
          runCommand: "Run /edit",
          runningCommand: "Applying…",
          rerunCommand: "Re-run",
          appliedBadge: "Applied",
          failedBadge: "Failed",
          emptyState: "No matching comments.",
          composerPlaceholder: "Leave feedback or type /edit to queue a runnable revision…",
          insertEditAction: "/edit",
          commandDetected: "Runnable /edit command",
          submitAction: "Post",
          anchorPrefix: "Section",
        }}
      />
    </div>
  );
}
