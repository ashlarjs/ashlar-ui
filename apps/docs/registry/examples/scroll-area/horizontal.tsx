import { For } from "solid-js";
import { ScrollArea } from "@ashlar-ui/ui/components/scroll-area";

/** A sideways strip; `type="always"` keeps the bar showing. */
export default function ScrollAreaHorizontal() {
  return (
    <ScrollArea orientation="horizontal" type="always" class="w-full max-w-md rounded-xl bg-card shadow-raised">
      <div class="flex w-max gap-3 p-3">
        <For each={Array.from({ length: 12 }, (_, i) => i + 1)}>
          {(n) => <div class="grid size-24 place-items-center rounded-lg bg-muted text-ui-sm text-muted-foreground">{n}</div>}
        </For>
      </div>
    </ScrollArea>
  );
}
