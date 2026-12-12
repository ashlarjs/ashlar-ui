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

export default function DialogDestructive() {
  return (
    <Dialog>
      <DialogTrigger as={Button} variant="destructive">Delete project</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete “Spring launch”?</DialogTitle>
          <DialogDescription>
            Its 14 tasks and 3 shared links are removed for everyone. This can’t be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose as={Button} variant="secondary">Keep project</DialogClose>
          <DialogClose as={Button} variant="destructive">Delete</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
