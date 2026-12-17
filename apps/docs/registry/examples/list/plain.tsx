import { createSignal } from "solid-js";
import { Avatar } from "@ashlar-ui/ui/components/avatar";
import { Button } from "@ashlar-ui/ui/components/button";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@ashlar-ui/ui/components/item";
import { List } from "@ashlar-ui/ui/components/list";

export default function ListPlain() {
  const [invites, setInvites] = createSignal([
    { id: "1", name: "Kenji Mori", email: "kenji@studio.dev" },
    { id: "2", name: "Ada Okafor", email: "ada@studio.dev" },
    { id: "3", name: "Theo Adeyemi", email: "theo@studio.dev" },
  ]);
  const remove = (id: string) => setInvites((list) => list.filter((i) => i.id !== id));
  return (
    <List
      aria-label="Pending invites"
      items={invites()}
      itemKey={(i) => i.id}
      empty="No pending invites."
      class="w-full max-w-md"
    >
      {(invite) => (
        <Item>
          <ItemMedia>
            <Avatar name={invite.name} size="sm" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{invite.name}</ItemTitle>
            <ItemDescription>{invite.email}</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button size="sm" variant="ghost" onClick={() => remove(invite.id)}>Revoke</Button>
          </ItemActions>
        </Item>
      )}
    </List>
  );
}
