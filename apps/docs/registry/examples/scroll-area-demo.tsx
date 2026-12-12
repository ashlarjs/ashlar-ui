import { For } from "solid-js";
import { ScrollArea } from "@ashlar-ui/ui/components/scroll-area";

const TAGS = Array.from({ length: 40 }, (_, i) => `v1.${40 - i}.0`);

export default function ScrollAreaDemo() {
  return (
    <ScrollArea aria-label="Releases" maxHeight={240} class="w-56 rounded-xl bg-card shadow-raised">
      <ul class="flex flex-col p-1.5">
        <For each={TAGS}>{(tag) => <li class="rounded-lg px-2.5 py-1.5 font-mono text-ui-sm hover:bg-accent">{tag}</li>}</For>
      </ul>
    </ScrollArea>
  );
}
