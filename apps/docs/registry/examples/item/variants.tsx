import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@ashlar-ui/ui/components/item";
import { BellIcon, LockIcon, MailIcon } from "@ashlar-ui/ui/icons";

export default function ItemVariants() {
  return (
    <ItemGroup class="w-full max-w-md gap-2">
      <Item>
        <ItemMedia variant="icon">
          <MailIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Plain</ItemTitle>
          <ItemDescription>No fill: rows in a list or a panel.</ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="muted">
        <ItemMedia variant="icon">
          <BellIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Muted</ItemTitle>
          <ItemDescription>A quiet fill that sets one row apart.</ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="outline">
        <ItemMedia variant="icon">
          <LockIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Outline</ItemTitle>
          <ItemDescription>A hairline, for the row that needs attention.</ItemDescription>
        </ItemContent>
        <ItemActions>Action needed</ItemActions>
      </Item>
    </ItemGroup>
  );
}
