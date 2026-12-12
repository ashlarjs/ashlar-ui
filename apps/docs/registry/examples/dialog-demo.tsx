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

export default function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger as={Button} variant="secondary">Pause automations</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Pause all automations?</DialogTitle>
          <DialogDescription>Running tasks finish, and nothing new starts until you resume.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose as={Button} variant="secondary">Cancel</DialogClose>
          <DialogClose as={Button}>Pause</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
