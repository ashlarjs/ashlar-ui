import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@ashlar-ui/ui/components/dialog";
import { Field, FieldLabel } from "@ashlar-ui/ui/components/field";
import { Input } from "@ashlar-ui/ui/components/input";

const NAME = "northpine-prod";

export default function DialogConfirmTyping() {
  const [typed, setTyped] = createSignal("");
  return (
    <Dialog onOpenChange={(open) => !open && setTyped("")}>
      <DialogTrigger as={Button} variant="destructive">Delete project</DialogTrigger>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Delete {NAME}?</DialogTitle>
          <DialogDescription>This removes every environment, deploy and log. It can't be undone.</DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>Type <span class="font-mono">{NAME}</span> to confirm</FieldLabel>
          <Input value={typed()} onInput={(e) => setTyped(e.currentTarget.value)} autocomplete="off" spellcheck={false} />
        </Field>
        <DialogFooter>
          <DialogClose as={Button} variant="secondary">Cancel</DialogClose>
          <DialogClose as={Button} variant="destructive" disabled={typed() !== NAME}>Delete forever</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
