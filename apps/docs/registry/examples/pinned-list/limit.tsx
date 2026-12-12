import { createSignal } from "solid-js";
import { PinToggle, PinnedList } from "@ashlar-ui/ui/components/pinned-list";

const views = [
  { id: "open", name: "Open invoices", count: 42 },
  { id: "overdue", name: "Overdue", count: 7 },
  { id: "eu", name: "EU customers", count: 318 },
  { id: "big", name: "Over $10k", count: 19 },
  { id: "new", name: "Created this week", count: 26 },
  { id: "disputed", name: "Disputed", count: 3 },
];

/** At most three pins; the pinned section stays, with a hint, when it is empty. */
export default function PinnedListLimit() {
  const [pinned, setPinned] = createSignal<string[]>([]);
  return (
    <div class="flex w-80 max-w-full flex-col gap-2">
      <div class="rounded-2xl bg-card p-1.5 shadow-raised">
        <PinnedList
          label="Saved views"
          items={views}
          pinned={pinned()}
          onPinnedChange={setPinned}
          maxPinned={3}
          getLabel={(v) => v.name}
          pinnedEmpty="Pin up to three views to keep them here."
          restTitle="Saved views"
        >
          {(view, pin) => (
            <div class="flex h-9 items-center gap-2 rounded-lg ps-3 pe-1.5 hover:bg-fill-hover">
              <span class="flex-1 truncate text-ui">{view.name}</span>
              <span class="text-ui-sm text-muted-foreground tabular-nums">{view.count}</span>
              <PinToggle pinned={pin.pinned} label={view.name} onClick={pin.toggle} reveal="always" />
            </div>
          )}
        </PinnedList>
      </div>
      <p class="px-1 text-ui-xs text-muted-foreground tabular-nums">{pinned().length} of 3 pinned</p>
    </div>
  );
}
