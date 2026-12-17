import { For } from "solid-js";
import { Item, ItemActions, ItemContent, ItemGroup, ItemMedia, ItemTitle } from "@ashlar-ui/ui/components/item";
import { FileTextIcon, ImageIcon, FolderIcon } from "@ashlar-ui/ui/icons";

const files = [
  { name: "brief.md", icon: FileTextIcon, size: "4 KB" },
  { name: "hero@2x.png", icon: ImageIcon, size: "1.2 MB" },
  { name: "exports", icon: FolderIcon, size: "18 items" },
  { name: "notes.txt", icon: FileTextIcon, size: "880 B" },
];

export default function ItemDense() {
  return (
    <ItemGroup class="w-full max-w-xs gap-0">
      <For each={files}>
        {(file) => (
          <Item size="sm" interactive>
            <ItemMedia variant="icon">
              <file.icon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle class="font-normal">{file.name}</ItemTitle>
            </ItemContent>
            <ItemActions>{file.size}</ItemActions>
          </Item>
        )}
      </For>
    </ItemGroup>
  );
}
