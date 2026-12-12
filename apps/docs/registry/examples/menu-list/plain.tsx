import { MenuList, MenuListItem, MenuListSeparator } from "@ashlar-ui/ui/components/menu-list"

export default function MenuListPlain() {
  return (
    <div class="frame-xl frame-p-1 w-48 bg-card shadow-raised">
      <MenuList variant="plain" tabindex={0} aria-label="Sort">
        <MenuListItem value="newest">Newest first</MenuListItem>
        <MenuListItem value="oldest">Oldest first</MenuListItem>
        <MenuListSeparator />
        <MenuListItem value="name">Name A–Z</MenuListItem>
        <MenuListItem value="size" disabled>
          Size (soon)
        </MenuListItem>
      </MenuList>
    </div>
  );
}
