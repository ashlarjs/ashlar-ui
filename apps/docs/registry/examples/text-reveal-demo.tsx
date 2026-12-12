import { Show, createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { TextReveal } from "@ashlar-ui/ui/components/text-reveal";

export default function TextRevealDemo() {
  const [run, setRun] = createSignal(0);
  return (
    <div class="flex max-w-md flex-col items-start gap-4">
      <Show when={run() + 1} keyed>
        <TextReveal as="h2" class="text-ui-2xl font-semibold" text="Ship the work, not the setup." />
      </Show>
      <Show when={run() + 1} keyed>
        <TextReveal split="char" class="text-ui text-muted-foreground" text={["Letter by letter,", "one line per entry."]} />
      </Show>
      <Button size="sm" variant="secondary" onClick={() => setRun((r) => r + 1)}>
        Replay
      </Button>
    </div>
  );
}
