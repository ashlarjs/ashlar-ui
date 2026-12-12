import { For, createSignal, onSettled } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { ChatMessage } from "@ashlar-ui/ui/components/chat-message";

const reply = `Tuesday lost $412 across 6 trades, and 4 of them came after your first loss of the day.
Three of those were VWAP reclaims taken against a falling 15-minute trend, which your playbook marks as a skip.
Without the trades after 11:00 the day closes +$38.`;

export default function ChatMessageDemo() {
  const [run, setRun] = createSignal(0);
  return (
    <div class="flex w-[28rem] max-w-full flex-col gap-4">
      <ChatMessage from="user" text="Why did Tuesday go red?" />
      <For each={[run()]}>{() => <Streamed />}</For>
      <Button size="sm" variant="secondary" class="self-start" onClick={() => setRun((n) => n + 1)}>
        Replay
      </Button>
    </div>
  );
}

/** Streams the reply a few words at a time, the way a model's tokens arrive. */
function Streamed() {
  const words = reply.split(/(?<=\s)/);
  const [n, setN] = createSignal(0);
  const at = Date.now();
  onSettled(() => {
    const id = window.setInterval(() => setN((i) => (i >= words.length ? (window.clearInterval(id), i) : i + 2)), 60);
    return () => window.clearInterval(id);
  });
  return <ChatMessage from="assistant" text={words.slice(0, n()).join("")} streaming={n() < words.length} at={at} />;
}
