import { createSignal } from "solid-js";
import { CheckboxIndicator } from "@ashlar-ui/ui/components/checkbox";
import { Item, ItemActions, ItemContent, ItemMedia, ItemTitle } from "@ashlar-ui/ui/components/item";
import { List } from "@ashlar-ui/ui/components/list";

const channels = [
  { id: "general", name: "general", members: 128 },
  { id: "design", name: "design", members: 24 },
  { id: "launch", name: "launch-q3", members: 17 },
  { id: "random", name: "random", members: 96 },
  { id: "archive", name: "old-archive", members: 3, archived: true },
];

export default function ListMultiple() {
  const [picked, setPicked] = createSignal<string[]>(["design"]);
  return (
    <div class="flex w-full max-w-sm flex-col gap-3">
      <List
        aria-label="Channels to join"
        items={channels}
        itemKey={(c) => c.id}
        selectionMode="multiple"
        selected={picked()}
        onSelectedChange={setPicked}
        itemDisabled={(c) => !!c.archived}
      >
        {(channel, state) => (
          <Item size="sm">
            <ItemMedia>
              {/* The checkbox's look, not a second control: the row is what you press. */}
              <CheckboxIndicator checked={state.selected()} disabled={state.disabled()} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle class="font-normal"># {channel.name}</ItemTitle>
            </ItemContent>
            <ItemActions>{channel.archived ? "Archived" : `${channel.members}`}</ItemActions>
          </Item>
        )}
      </List>
      <p class="px-3 text-ui-sm text-muted-foreground">{picked().length} selected · Space toggles, ⌘A selects all</p>
    </div>
  );
}
