import { createSignal } from "solid-js";
import { ChatHistory, type ChatThread } from "@ashlar-ui/ui/components/chat-history";

const HOUR = 3_600_000;
const topics = ["Drawdown math", "Opening range rules", "Weekly review", "Margin call follow-up", "Journal export", "Risk per trade", "Session recap", "Broker fees"];

export default function ChatHistoryLongList() {
  const now = Date.now();
  // Two thousand threads: only the rows in view render.
  const [threads, setThreads] = createSignal<ChatThread[]>(
    Array.from({ length: 2000 }, (_, i) => ({
      id: String(i + 1),
      title: `${topics[i % topics.length]} #${2000 - i}`,
      updatedAt: now - i * 5 * HOUR,
      unread: i % 11 === 3,
    })),
  );
  const [active, setActive] = createSignal("1");
  const update = (id: string, f: (t: ChatThread) => ChatThread) => setThreads((ts) => ts.map((t) => (t.id === id ? f(t) : t)));
  return (
    <ChatHistory
      class="h-96 w-64 rounded-2xl bg-secondary p-3"
      threads={threads()}
      activeId={active()}
      onSelect={(id) => {
        setActive(id);
        update(id, (t) => ({ ...t, unread: false }));
      }}
      onRename={(id, title) => update(id, (t) => ({ ...t, title }))}
      onToggleUnread={(id) => update(id, (t) => ({ ...t, unread: !t.unread }))}
      onDelete={(id) => setThreads((ts) => ts.filter((t) => t.id !== id))}
    />
  );
}
