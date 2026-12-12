import { createSignal } from "solid-js";
import { CopyIcon, DownloadIcon, LinkIcon, TrashIcon } from "@ashlar-ui/ui/icons";
import { Command, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from "@ashlar-ui/ui/components/command";

export default function CommandOnSelect() {
  const [last, setLast] = createSignal("nothing yet");
  return (
    <div class="flex w-full max-w-sm flex-col gap-2">
      <div class="rounded-xl shadow-surface">
        <Command loop>
          <CommandInput placeholder="Actions…" aria-label="Actions" />
          <CommandList>
            <CommandGroup heading="File">
              <CommandItem onSelect={() => setLast("Copied link")}><LinkIcon />Copy link<CommandShortcut>⌘L</CommandShortcut></CommandItem>
              <CommandItem onSelect={() => setLast("Duplicated")}><CopyIcon />Duplicate<CommandShortcut>⌘D</CommandShortcut></CommandItem>
              <CommandItem onSelect={() => setLast("Downloaded")}><DownloadIcon />Download</CommandItem>
              <CommandItem disabled><TrashIcon />Delete (owner only)</CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </div>
      <p class="px-1 text-ui-sm text-muted-foreground">Last action: {last()}</p>
    </div>
  );
}
