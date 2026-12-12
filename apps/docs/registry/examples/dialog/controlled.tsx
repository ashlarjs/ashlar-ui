import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@ashlar-ui/ui/components/dialog";

export default function DialogControlled() {
  const [open, setOpen] = createSignal(false);
  const [saving, setSaving] = createSignal(false);
  const save = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setOpen(true);
    }, 700);
  };
  return (
    <>
      <Button disabled={saving()} onClick={save}>{saving() ? "Saving…" : "Save draft"}</Button>
      <Dialog open={open()} onOpenChange={setOpen}>
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>Couldn't save</DialogTitle>
            <DialogDescription>You're offline. The draft is kept on this device and saves when you reconnect.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose as={Button}>OK</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
