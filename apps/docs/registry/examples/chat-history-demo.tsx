import { createSignal } from "solid-js";
import { ChatHistory, type ChatThread } from "@ashlar-ui/ui/components/chat-history";

const MIN = 60_000;

export default function ChatHistoryDemo() {
  const now = Date.now();
  const [threads, setThreads] = createSignal<ChatThread[]>([
    { id: "1", title: "Why did Tuesday go red?", updatedAt: now - 4 * MIN },
    { id: "2", title: "Opening range rules for NQ", updatedAt: now - 3 * 60 * MIN, unread: true },
    { id: "3", title: "Weekly review, March 9", updatedAt: now - 26 * 60 * MIN },
    { id: "4", title: "Topstep drawdown math", updatedAt: now - 5 * 24 * 60 * MIN },
  ]);
  const [active, setActive] = createSignal("1");
  const update = (id: string, f: (t: ChatThread) => ChatThread) => setThreads((ts) => ts.map((t) => (t.id === id ? f(t) : t)));
  let next = 5;
  return (
    <ChatHistory
      class="h-80 w-64 rounded-2xl bg-secondary p-3"
      threads={threads()}
      activeId={active()}
      onSelect={(id) => {
        setActive(id);
        update(id, (t) => ({ ...t, unread: false }));
      }}
      onNewChat={() => {
        const id = String(next++);
        setThreads((ts) => [{ id, title: "New chat", updatedAt: Date.now() }, ...ts]);
        setActive(id);
      }}
      onRename={(id, title) => update(id, (t) => ({ ...t, title }))}
      onToggleUnread={(id) => update(id, (t) => ({ ...t, unread: !t.unread }))}
      onDelete={(id) => setThreads((ts) => ts.filter((t) => t.id !== id))}
    />
  );
}
