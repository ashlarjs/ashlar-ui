import { createSignal } from "solid-js";
import { Avatar } from "@ashlar-ui/ui/components/avatar";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@ashlar-ui/ui/components/item";
import { List } from "@ashlar-ui/ui/components/list";
import { CheckIcon } from "@ashlar-ui/ui/icons";

const people = [
  { id: "mara", name: "Mara Lindqvist", role: "Design lead" },
  { id: "theo", name: "Theo Adeyemi", role: "Support" },
  { id: "ines", name: "Inês Duarte", role: "Engineering" },
  { id: "kenji", name: "Kenji Mori", role: "Product" },
  { id: "ada", name: "Ada Okafor", role: "Research" },
];

export default function ListDemo() {
  const [owner, setOwner] = createSignal<string[]>(["ines"]);
  return (
    <div class="flex w-full max-w-sm flex-col gap-3">
      <List
        aria-label="Owner"
        items={people}
        itemKey={(p) => p.id}
        selectionMode="single"
        selected={owner()}
        onSelectedChange={setOwner}
      >
        {(person, state) => (
          <Item>
            <ItemMedia>
              <Avatar name={person.name} size="sm" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{person.name}</ItemTitle>
              <ItemDescription>{person.role}</ItemDescription>
            </ItemContent>
            <ItemActions class="text-foreground">{state.selected() ? <CheckIcon /> : null}</ItemActions>
          </Item>
        )}
      </List>
      <p class="px-3 text-ui-sm text-muted-foreground">Owner: {people.find((p) => p.id === owner()[0])?.name ?? "none"}</p>
    </div>
  );
}
