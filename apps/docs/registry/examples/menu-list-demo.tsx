import { For, Show, createSignal } from "solid-js"
import { AlignLeftIcon, ImageIcon, ListTodoIcon, QuoteIcon, TableIcon, TypeIcon } from "@ashlar-ui/ui/icons"
import { Input } from "@ashlar-ui/ui/components/input"
import {
  MenuList,
  MenuListEmpty,
  MenuListGroup,
  MenuListItem,
  MenuListItemText,
  MenuListLabel,
  MenuListShortcut,
  type MenuListHandle,
} from "@ashlar-ui/ui/components/menu-list"

const blocks = [
  { id: "text", title: "Text", description: "Plain paragraph", Icon: AlignLeftIcon },
  { id: "h1", title: "Heading 1", description: "Big section heading", Icon: TypeIcon, hint: "#" },
  { id: "todo", title: "To-do list", description: "Track tasks", Icon: ListTodoIcon, hint: "[]" },
  { id: "quote", title: "Quote", description: "Capture a quote", Icon: QuoteIcon, hint: ">" },
  { id: "image", title: "Image", description: "Upload or embed", Icon: ImageIcon },
  { id: "table", title: "Table", description: "Rows and columns", Icon: TableIcon },
]

export default function MenuListDemo() {
  let list: MenuListHandle | undefined
  const [query, setQuery] = createSignal("")
  const [picked, setPicked] = createSignal<string | null>(null)
  const items = () => blocks.filter((b) => b.title.toLowerCase().includes(query().toLowerCase()))
  return (
    <div class="flex w-72 flex-col gap-2">
      <Input
        value={query()}
        onInput={(e) => setQuery(e.currentTarget.value)}
        onKeyDown={(e) => list?.onKeyDown(e) && e.preventDefault()}
        placeholder="Filter blocks, then ↑ ↓ ↵"
        aria-label="Filter blocks"
      />
      <MenuList handle={(h) => (list = h)} aria-label="Blocks">
        <MenuListGroup>
          <MenuListLabel>Blocks</MenuListLabel>
          <For each={items()}>
            {(block) => (
              <MenuListItem value={block.id} onSelect={() => setPicked(block.title)}>
                <block.Icon />
                <MenuListItemText title={block.title} description={block.description} />
                <Show when={block.hint}>
                  <MenuListShortcut>{block.hint}</MenuListShortcut>
                </Show>
              </MenuListItem>
            )}
          </For>
        </MenuListGroup>
        <Show when={items().length === 0}>
          <MenuListEmpty>No blocks</MenuListEmpty>
        </Show>
      </MenuList>
      <p class="text-xs text-muted-foreground">{picked() ? `Picked: ${picked()}` : "Focus stays in the input."}</p>
    </div>
  );
}
