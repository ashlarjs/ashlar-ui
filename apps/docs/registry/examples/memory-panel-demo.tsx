import { createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import { MemoryPanel, type MemoryItem } from "@ashlar-ui/ui/components/memory-panel";

const INITIAL_MEMORIES: MemoryItem[] = [
  {
    id: "m1",
    category: "Style",
    content: "Write UI copy in concise Hong Kong Traditional Chinese and English.",
    paused: false,
    updatedAt: "Dec 18",
  },
  {
    id: "m2",
    category: "Style",
    content: "Use metric units and 24-hour timestamps in schedules.",
    paused: false,
    updatedAt: "Dec 14",
  },
  {
    id: "m3",
    category: "Workspace",
    content: "Primary development repository uses SolidJS v2 and Tailwind tokens.",
    paused: false,
    updatedAt: "Dec 19",
  },
  {
    id: "m4",
    category: "Workspace",
    content: "Run verification builds on the remote m1pro host.",
    paused: true,
    updatedAt: "Dec 11",
  },
  {
    id: "m5",
    category: "Personal",
    content: "Based in Hong Kong (UTC+8); prefers short action-first summaries.",
    paused: false,
    updatedAt: "Dec 09",
  },
];

export default function MemoryPanelDemo(): JSX.Element {
  const [enabled, setEnabled] = createSignal(true);
  const [memories, setMemories] = createSignal<MemoryItem[]>(INITIAL_MEMORIES);
  const [activeCategory, setActiveCategory] = createSignal("all");
  const [undoState, setUndoState] = createSignal<{ item: MemoryItem; index: number } | null>(null);

  const handleEdit = (id: string, content: string) => {
    setMemories((prev) =>
      prev.map((m) => (m.id === id ? { ...m, content, updatedAt: "Just now" } : m)),
    );
  };

  const handleTogglePause = (id: string, paused: boolean) => {
    setMemories((prev) => prev.map((m) => (m.id === id ? { ...m, paused } : m)));
  };

  const handleForget = (id: string) => {
    const list = memories();
    const index = list.findIndex((m) => m.id === id);
    if (index < 0) return;
    setUndoState({ item: list[index], index });
    setMemories(list.filter((m) => m.id !== id));
  };

  const handleUndo = () => {
    const entry = undoState();
    if (!entry) return;
    setMemories((prev) => {
      const next = [...prev];
      next.splice(Math.min(entry.index, next.length), 0, entry.item);
      return next;
    });
    setUndoState(null);
  };

  return (
    <div class="mx-auto w-full max-w-xl p-4">
      <MemoryPanel
        enabled={enabled()}
        memories={memories()}
        categories={["Style", "Workspace", "Personal"]}
        activeCategory={activeCategory()}
        undoItem={undoState()?.item ?? null}
        onToggleEnabled={setEnabled}
        onCategoryChange={setActiveCategory}
        onEdit={handleEdit}
        onTogglePause={handleTogglePause}
        onForget={handleForget}
        onUndo={handleUndo}
        onDismissUndo={() => setUndoState(null)}
        labels={{
          title: "What the assistant remembers",
          masterOn: "On",
          masterOff: "Off",
          masterPausedNotice: "Memory is paused globally. Saved items remain editable below.",
          allCategories: "All",
          editAction: "Edit",
          saveAction: "Save",
          cancelAction: "Cancel",
          pauseAction: "Pause",
          resumeAction: "Resume",
          forgetAction: "Forget",
          pausedBadge: "Paused",
          emptyState: "No memories saved in this category.",
          trayActiveSuffix: "active",
          trayPausedSuffix: "paused",
          forgottenPrefix: "Forgot",
          undoAction: "Undo",
          dismissAction: "Dismiss",
        }}
      />
    </div>
  );
}
