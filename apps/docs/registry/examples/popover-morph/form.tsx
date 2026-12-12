import { createSignal } from "solid-js"
import { MailIcon } from "@ashlar-ui/ui/icons"
import { Button } from "@ashlar-ui/ui/components/button"
import { Input } from "@ashlar-ui/ui/components/input"
import { Label } from "@ashlar-ui/ui/components/label"
import {
  MorphPopover,
  MorphPopoverCloseButton,
  MorphPopoverContent,
  MorphPopoverDescription,
  MorphPopoverFooter,
  MorphPopoverHeader,
  MorphPopoverTitle,
  MorphPopoverTrigger,
} from "@ashlar-ui/ui/components/popover-morph"

export default function PopoverMorphForm() {
  const [open, setOpen] = createSignal(false)
  const [sent, setSent] = createSignal<string | null>(null)

  return (
    <div class="flex flex-col items-center gap-3">
      <MorphPopover open={open()} onOpenChange={setOpen}>
        <MorphPopoverTrigger>
          <MailIcon />
          Invite
        </MorphPopoverTrigger>
        <MorphPopoverContent>
          <MorphPopoverCloseButton />
          <MorphPopoverHeader>
            <MorphPopoverTitle>Invite a teammate</MorphPopoverTitle>
            <MorphPopoverDescription>They get edit access to this project.</MorphPopoverDescription>
          </MorphPopoverHeader>
          <form
            id="invite-form"
            class="flex flex-col gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              const email = new FormData(event.currentTarget as HTMLFormElement).get("email")
              setSent(String(email))
              setOpen(false)
            }}
          >
            <Label for="invite-email">Email</Label>
            <Input id="invite-email" name="email" type="email" required placeholder="mei@example.com" />
          </form>
          <MorphPopoverFooter>
            <Button type="submit" form="invite-form" size="sm">
              Send invite
            </Button>
          </MorphPopoverFooter>
        </MorphPopoverContent>
      </MorphPopover>
      <p class="text-xs text-muted-foreground">{sent() ? `Invite sent to ${sent()}.` : "No invites sent yet."}</p>
    </div>
  );
}
