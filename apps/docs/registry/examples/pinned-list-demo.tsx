import { Avatar } from "@ashlar-ui/ui/components/avatar";
import { PinToggle, PinnedList } from "@ashlar-ui/ui/components/pinned-list";

const chats = [
  { id: "mara", name: "Mara Lindqvist", last: "Sent the revised pricing deck", time: "9:41" },
  { id: "ops", name: "Ops on-call", last: "Paging resolved, writing it up", time: "9:12" },
  { id: "tomas", name: "Tomás Ferreira", last: "Can we move the review to 3?", time: "Yesterday" },
  { id: "aiko", name: "Aiko Tanaka", last: "Mockups are in the shared folder", time: "Yesterday" },
  { id: "design", name: "Design crit", last: "Notes from Thursday", time: "Mon" },
  { id: "jonah", name: "Jonah Weiss", last: "Thanks, that fixed it", time: "Sep 28" },
];

export default function PinnedListDemo() {
  return (
    <div class="w-88 max-w-full rounded-2xl bg-card p-1.5 shadow-raised">
      <PinnedList label="Conversations" items={chats} defaultPinned={["ops"]} getLabel={(c) => c.name}>
        {(chat, pin) => (
          <div class="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-fill-hover">
            <Avatar name={chat.name} size="sm" />
            <div class="flex min-w-0 flex-1 flex-col">
              <div class="flex items-baseline justify-between gap-2">
                <span class="truncate text-ui font-medium">{chat.name}</span>
                <span class="shrink-0 text-ui-xs text-muted-foreground tabular-nums">{chat.time}</span>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="truncate text-ui-sm text-muted-foreground">{chat.last}</span>
                <PinToggle pinned={pin.pinned} label={chat.name} onClick={pin.toggle} class="-my-1 -me-1.5" />
              </div>
            </div>
          </div>
        )}
      </PinnedList>
    </div>
  );
}
