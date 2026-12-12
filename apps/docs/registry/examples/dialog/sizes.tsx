import { For } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@ashlar-ui/ui/components/dialog";

export default function DialogSizes() {
  return (
    <div class="flex gap-2">
      <For each={["sm", "md", "lg"] as const}>
        {(size) => (
          <Dialog>
            <DialogTrigger as={Button} variant="secondary">{size}</DialogTrigger>
            <DialogContent size={size}>
              <DialogHeader>
                <DialogTitle>A {size} dialog</DialogTitle>
                <DialogDescription>The width changes; padding and type stay the same.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose as={Button}>Done</DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </For>
    </div>
  );
}
