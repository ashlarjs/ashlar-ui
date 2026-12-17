import { createSignal, onSettled } from "solid-js"
import { FileIcon, InboxIcon, SettingsIcon, UserIcon } from "@ashlar-ui/ui/icons"
import { Button } from "@ashlar-ui/ui/components/button"
import {
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@ashlar-ui/ui/components/command"
import { Kbd, KbdGroup } from "@ashlar-ui/ui/components/kbd"

const pages = ["Introduction", "Installation", "Theming", "Motion", "Accessibility", "Changelog"]

export default function CommandPaletteExample() {
  const [open, setOpen] = createSignal(false)
  onSettled(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "j" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Open palette
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>J</Kbd>
        </KbdGroup>
      </Button>
      <CommandDialog size="palette" open={open()} onOpenChange={setOpen} title="Search" commandProps={{ loop: true }}>
        <CommandInput placeholder="Search pages and actions…" aria-label="Search" />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          <CommandGroup heading="Pages">
            {pages.map((page) => (
              <CommandItem onSelect={() => setOpen(false)}>
                <FileIcon />
                {page}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Actions">
            <CommandItem onSelect={() => setOpen(false)}>
              <InboxIcon />
              Open inbox
            </CommandItem>
            <CommandItem onSelect={() => setOpen(false)}>
              <UserIcon />
              Edit profile
              <CommandShortcut>⌘P</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => setOpen(false)}>
              <SettingsIcon />
              Preferences
              <CommandShortcut>⌘,</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
        <CommandFooter aria-hidden="true">
          <span>
            <Kbd keys="up" />
            <Kbd keys="down" />
            Navigate
          </span>
          <span>
            <Kbd keys="enter" />
            Open
          </span>
          <span>
            <Kbd keys="esc" />
            Close
          </span>
        </CommandFooter>
      </CommandDialog>
    </>
  )
}
