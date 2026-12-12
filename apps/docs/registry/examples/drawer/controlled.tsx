import { createSignal } from "solid-js"
import { Button } from "@ashlar-ui/ui/components/button"
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@ashlar-ui/ui/components/drawer"

export default function DrawerControlled() {
  const [open, setOpen] = createSignal(false)
  const [archived, setArchived] = createSignal(0)

  return (
    <div class="flex flex-col items-center gap-2">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Review 3 old threads
      </Button>
      <p class="text-xs text-muted-foreground tabular-nums">{archived()} archived</p>
      <Drawer open={open()} onOpenChange={setOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Archive old threads?</DrawerTitle>
            <DrawerDescription>3 threads have had no replies for 30 days.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody class="text-muted-foreground">
            Archived threads stay searchable and come back when someone replies.
          </DrawerBody>
          <DrawerFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Not now
            </Button>
            <Button
              onClick={() => {
                setArchived((n) => n + 3)
                setOpen(false)
              }}
            >
              Archive
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
