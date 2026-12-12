import { For } from "solid-js";
import { Highlight } from "@ashlar-ui/ui/components/highlight";

const files = [
  { name: "Q3 board deck.pdf", size: "4.2 MB", edited: "2h ago" },
  { name: "Pricing model.xlsx", size: "880 KB", edited: "Yesterday" },
  { name: "Launch checklist.md", size: "12 KB", edited: "Mon" },
  { name: "Brand assets.zip", size: "61 MB", edited: "Sep 28" },
];

/** Wrap markup you already have and point itemSelector at its rows. */
export default function HighlightExistingList() {
  return (
    <Highlight as="ul" itemSelector="li" highlightClass="rounded-lg bg-muted" class="w-96 max-w-full rounded-2xl bg-card p-1.5 shadow-raised">
      <For each={files}>
        {(f) => (
          <li class="flex h-10 items-center gap-3 rounded-lg px-3 text-ui">
            <span class="min-w-0 flex-1 truncate">{f.name}</span>
            <span class="w-16 text-end text-ui-sm text-muted-foreground tabular-nums">{f.size}</span>
            <span class="w-20 text-end text-ui-sm text-muted-foreground">{f.edited}</span>
          </li>
        )}
      </For>
    </Highlight>
  );
}
