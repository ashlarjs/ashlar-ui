import { For, Show, createSignal, onCleanup } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { ChatComposer, ChatComposerAction } from "@ashlar-ui/ui/components/chat-composer";
import { ChatHistory, type ChatThread } from "@ashlar-ui/ui/components/chat-history";
import { ChatMessage } from "@ashlar-ui/ui/components/chat-message";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@ashlar-ui/ui/components/menu";
import { MoreHorizontalIcon, PaperclipIcon, TrashIcon, UploadIcon } from "@ashlar-ui/ui/icons";

type Turn = { from: "user" | "assistant"; text: string; at: number };

const answer =
  "Your best setup this month is the opening range breakout: 14 trades, 64% winners, +1.8R on average.\nThe VWAP reclaim is close to flat once commissions come out, so it's worth a smaller size until it earns more.";

export default function Conversation() {
  const [threads, setThreads] = createSignal<ChatThread[]>([{ id: "a", title: "Best setup this month", updatedAt: Date.now() }]);
  const [turns, setTurns] = createSignal<Turn[]>([]);
  const [busy, setBusy] = createSignal(false);
  let timer: number | undefined;
  onCleanup(() => clearInterval(timer));

  const send = (text: string) => {
    setTurns((t) => [...t, { from: "user", text, at: Date.now() }, { from: "assistant", text: "", at: Date.now() }]);
    setBusy(true);
    const words = answer.split(/(?<=\s)/);
    let n = 0;
    timer = window.setInterval(() => {
      n += 2;
      setTurns((t) => [...t.slice(0, -1), { ...t[t.length - 1], text: words.slice(0, n).join("") }]);
      if (n >= words.length) stop();
    }, 60);
  };
  const stop = () => {
    window.clearInterval(timer);
    setBusy(false);
  };

  return (
    <div class="flex h-[26rem] w-full max-w-3xl gap-3">
      <ChatHistory
        class="hidden w-56 shrink-0 rounded-2xl bg-secondary p-3 sm:flex"
        threads={threads()}
        activeId="a"
        disabled={busy()}
        onSelect={() => {}}
        onNewChat={() => setTurns([])}
        onDelete={(id) => setThreads((ts) => ts.filter((t) => t.id !== id))}
      />
      <section aria-label="Conversation" class="flex min-w-0 flex-1 flex-col rounded-2xl bg-secondary p-3">
        <header class="flex items-center justify-between ps-1">
          <h3 class="truncate text-ui font-medium">Best setup this month</h3>
          <div class="flex items-center gap-0.5">
            <Button size="icon-sm" variant="ghost" aria-label="Share chat">
              <UploadIcon />
            </Button>
            <Menu align="end">
              <MenuTrigger as={Button} size="icon-sm" variant="ghost" aria-label="More actions for this chat">
                <MoreHorizontalIcon />
              </MenuTrigger>
              <MenuContent>
                <MenuItem variant="destructive" onSelect={() => setTurns([])}>
                  <TrashIcon />
                  Delete chat
                </MenuItem>
              </MenuContent>
            </Menu>
          </div>
        </header>
        <div role="log" aria-label="Messages" class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-1 py-4">
          <Show when={turns().length} fallback={<p class="m-auto text-ui text-muted-foreground">Ask about your trades to start.</p>}>
            {/* keyed={false}: the streaming turn is a new object each tick, and a keyed list would remount it. */}
            <For each={turns()} keyed={false}>
              {(t, i) => <ChatMessage from={t().from} text={t().text} at={t().at} streaming={busy() && i === turns().length - 1} />}
            </For>
          </Show>
        </div>
        <ChatComposer
          placeholder="What was my best setup this month?"
          busy={busy()}
          onSubmit={send}
          onStop={stop}
          start={
            <ChatComposerAction label="Attach a file">
              <PaperclipIcon />
            </ChatComposerAction>
          }
        />
      </section>
    </div>
  );
}
