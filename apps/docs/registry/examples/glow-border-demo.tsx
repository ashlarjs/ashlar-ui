import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { GlowBorder } from "@ashlar-ui/ui/components/glow-border";
import { ArrowUpIcon } from "@ashlar-ui/ui/icons";

export default function GlowBorderDemo() {
  const [waiting, setWaiting] = createSignal(false);
  const [text, setText] = createSignal("");
  let timer: number | undefined;
  const send = (e: SubmitEvent) => {
    e.preventDefault();
    if (waiting()) return;
    setText("");
    setWaiting(true);
    window.clearTimeout(timer);
    timer = window.setTimeout(() => setWaiting(false), 4000);
  };
  return (
    <GlowBorder active={waiting()} class="w-96 max-w-full">
      <form onSubmit={send} class="flex items-center gap-2 py-1.5 ps-4 pe-1.5">
        <input
          aria-label="Message"
          value={text()}
          onInput={(e) => setText(e.currentTarget.value)}
          placeholder={waiting() ? "Waiting for a reply…" : "Ask about your trades"}
          class="h-8 min-w-0 flex-1 bg-transparent text-ui outline-none placeholder:text-muted-foreground/72"
        />
        <Button type="submit" size="icon-sm" class="rounded-full" aria-label="Send" disabled={waiting()}>
          <ArrowUpIcon />
        </Button>
      </form>
    </GlowBorder>
  );
}
