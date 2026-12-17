import { createSignal } from "solid-js";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@ashlar-ui/ui/components/item";
import { List } from "@ashlar-ui/ui/components/list";
import { FileTextIcon } from "@ashlar-ui/ui/icons";

const dirs = ["src/core", "src/ui", "src/api", "docs", "tests"];
const files = Array.from({ length: 10_000 }, (_, i) => ({
  id: `f${i}`,
  name: `module-${String(i + 1).padStart(5, "0")}.ts`,
  dir: dirs[i % dirs.length],
  kb: ((i * 37) % 900) + 4,
}));

export default function ListLongList() {
  const [opened, setOpened] = createSignal("none");
  return (
    <div class="flex w-full max-w-md flex-col gap-3">
      {/* Ten thousand rows: only the ones in view render. */}
      <List
        aria-label="Files"
        items={files}
        itemKey={(f) => f.id}
        onAction={(_, f) => setOpened(f.name)}
        class="h-80 overflow-y-auto overscroll-contain rounded-2xl bg-secondary p-1.5 scrollbar-thin"
      >
        {(file) => (
          <Item size="sm">
            <ItemMedia variant="icon">
              <FileTextIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle class="font-normal">{file.name}</ItemTitle>
              <ItemDescription class="line-clamp-1">{file.dir}</ItemDescription>
            </ItemContent>
            <ItemActions>{file.kb} KB</ItemActions>
          </Item>
        )}
      </List>
      <p class="px-3 text-ui-sm text-muted-foreground">Opened: {opened()}</p>
    </div>
  );
}
