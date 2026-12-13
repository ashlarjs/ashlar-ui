import { createSignal } from "solid-js"
import { Button } from "@ashlar-ui/ui/components/button"
import { Input } from "@ashlar-ui/ui/components/input"
import { Label } from "@ashlar-ui/ui/components/label"
import {
  Popover,
  PopoverContent,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@ashlar-ui/ui/components/popover"

export default function PopoverControlled() {
  const [open, setOpen] = createSignal(false)
  const [name, setName] = createSignal("Kyoto trip")
  const [draft, setDraft] = createSignal(() => name())

  return (
    <Popover
      open={open()}
      onOpenChange={(next) => {
        if (next) setDraft(name())
        setOpen(next)
      }}
    >
      <PopoverTrigger as={Button} variant="secondary">{name()}</PopoverTrigger>
      <PopoverContent>
        <form
          class="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            setName(draft().trim() || name())
            setOpen(false)
          }}
        >
          <PopoverHeader>
            <PopoverTitle>Rename project</PopoverTitle>
          </PopoverHeader>
          <div class="flex flex-col gap-1.5">
            <Label for="popover-project-name">Name</Label>
            <Input id="popover-project-name" value={draft()} onInput={(event) => setDraft(event.currentTarget.value)} />
          </div>
          <PopoverFooter>
            <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Rename
            </Button>
          </PopoverFooter>
        </form>
      </PopoverContent>
    </Popover>
  );
}
