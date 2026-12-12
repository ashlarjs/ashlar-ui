import { Show, createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { CloseButton } from "@ashlar-ui/ui/components/close-button";

export default function CloseButtonDemo() {
  const [open, setOpen] = createSignal(true);
  return (
    <Show when={open()} fallback={<Button size="sm" variant="secondary" onClick={() => setOpen(true)}>Show the notice again</Button>}>
      <div class="flex w-full max-w-sm items-start gap-3 rounded-xl bg-card p-3 ps-4 shadow-raised">
        <div class="flex flex-1 flex-col gap-0.5 py-0.5">
          <p class="text-ui font-medium">New: keyboard shortcuts</p>
          <p class="text-ui-sm text-muted-foreground">Press ? anywhere to see them all.</p>
        </div>
        <CloseButton label="Dismiss notice" onClick={() => setOpen(false)} />
      </div>
    </Show>
  );
}
