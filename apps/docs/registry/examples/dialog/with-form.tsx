
import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@ashlar-ui/ui/components/dialog"
import { Input } from "@ashlar-ui/ui/components/input"
import { Label } from "@ashlar-ui/ui/components/label"

export default function DialogWithForm() {
  const [open, setOpen] = createSignal(false);
  const [name, setName] = createSignal("Alex Chen");
  return (
    <div class="flex flex-col items-center gap-2">
      <Dialog open={open()} onOpenChange={setOpen}>
        <DialogTrigger as={Button} variant="secondary">Edit profile</DialogTrigger>
        <DialogContent>
          <form
            class="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              setName(String(data.get("name") || name()))
              setOpen(false);
            }}
          >
            <DialogHeader>
              <DialogTitle>Edit profile</DialogTitle>
              <DialogDescription>This is how teammates see you in comments and mentions.</DialogDescription>
            </DialogHeader>
            <div class="flex flex-col gap-2">
              <Label for="profile-name">Display name</Label>
              <Input id="profile-name" name="name" value={name()} />
            </div>
            <DialogFooter>
              <DialogClose as={Button} type="button" variant="secondary">Cancel</DialogClose>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <p class="text-sm text-muted-foreground">Signed in as {name()}</p>
    </div>
  );
}
