import { createSignal } from "solid-js"
import { CopyIcon, EditIcon, FolderIcon, LinkIcon, PinIcon, TrashIcon } from "@ashlar-ui/ui/icons"
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuGroup,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@ashlar-ui/ui/components/context-menu"

export default function ContextMenuDemo() {
  const [pinned, setPinned] = createSignal(false)
  const [sort, setSort] = createSignal("recent")
  return (
    <ContextMenu>
      <ContextMenuTrigger class="flex h-40 w-full max-w-sm flex-col items-center justify-center gap-1 rounded-2xl bg-muted/50 text-sm text-muted-foreground shadow-well">
        <FolderIcon class="size-5" />
        Right-click (or long-press) the trip folder
      </ContextMenuTrigger>
      <ContextMenuContent class="w-56">
        <ContextMenuGroup>
          <ContextMenuLabel>Lisbon, May 2027</ContextMenuLabel>
          <ContextMenuItem>
            <EditIcon />
            Rename
            <ContextMenuShortcut>F2</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem>
            <CopyIcon />
            Duplicate
            <ContextMenuShortcut>⌘D</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem>
            <LinkIcon />
            Copy share link
          </ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuCheckboxItem checked={pinned()} onChange={setPinned}>
          Pin to Home
        </ContextMenuCheckboxItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <PinIcon />
            Sort files by
          </ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuRadioGroup value={sort()} onChange={setSort}>
              <ContextMenuRadioItem value="recent">Recently edited</ContextMenuRadioItem>
              <ContextMenuRadioItem value="name">Name</ContextMenuRadioItem>
              <ContextMenuRadioItem value="date">Trip date</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">
          <TrashIcon />
          Move to trash
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
