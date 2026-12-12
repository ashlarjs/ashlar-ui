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

export default function DialogNoCloseButton() {
  return (
    <Dialog>
      <DialogTrigger as={Button} variant="secondary">Review terms</DialogTrigger>
      <DialogContent showClose={false}>
        <DialogHeader>
          <DialogTitle>Updated terms of service</DialogTitle>
          <DialogDescription>
            We changed how long we keep deleted files: they now stay in the trash for 30 days instead of 7.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose as={Button}>Got it</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
