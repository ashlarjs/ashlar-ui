import { createSignal } from "solid-js"
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuTrigger,
} from "@ashlar-ui/ui/components/context-menu"

export default function ContextMenuCheckboxes() {
  const [columns, setColumns] = createSignal({ owner: true, size: true, modified: false })

  const toggle = (key: "owner" | "size" | "modified") => (checked: boolean) =>
    setColumns((prev: { owner: boolean; size: boolean; modified: boolean }) => ({ ...prev, [key]: checked }))

  return (
    <ContextMenu>
      <ContextMenuTrigger class="flex h-32 w-full max-w-xs items-center justify-center rounded-2xl bg-muted/50 text-sm text-muted-foreground shadow-well">
        Right-click the table header
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuGroup>
          <ContextMenuLabel inset>Columns</ContextMenuLabel>
          <ContextMenuCheckboxItem checked={columns().owner} onChange={toggle("owner")}>
            Owner
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem checked={columns().size} onChange={toggle("size")}>
            Size
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem checked={columns().modified} onChange={toggle("modified")}>
            Last modified
          </ContextMenuCheckboxItem>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  );
}
