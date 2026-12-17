import { Avatar } from "@ashlar-ui/ui/components/avatar";
import { Button } from "@ashlar-ui/ui/components/button";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemSeparator, ItemTitle } from "@ashlar-ui/ui/components/item";
import { ChevronRightIcon, FolderIcon } from "@ashlar-ui/ui/icons";

export default function ItemDemo() {
  return (
    <ItemGroup class="w-full max-w-md">
      <Item href="#design">
        <ItemMedia variant="icon">
          <FolderIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Design reviews</ItemTitle>
          <ItemDescription>24 files, updated 2 hours ago</ItemDescription>
        </ItemContent>
        <ItemActions>
          <ChevronRightIcon class="rtl:rotate-180" />
        </ItemActions>
      </Item>
      <ItemSeparator />
      <Item>
        <ItemMedia>
          <Avatar name="Mara Lindqvist" size="sm" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Mara Lindqvist</ItemTitle>
          <ItemDescription>Invited you to edit “Q3 roadmap”.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm" variant="secondary">Decline</Button>
          <Button size="sm">Accept</Button>
        </ItemActions>
      </Item>
    </ItemGroup>
  );
}
