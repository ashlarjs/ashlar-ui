import { Button } from "@ashlar-ui/ui/components/button"
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@ashlar-ui/ui/components/drawer"

export default function DrawerNoCloseButton() {
  return (
    <Drawer>
      <DrawerTrigger as={Button} variant="secondary">Show receipt</DrawerTrigger>
      <DrawerContent showClose={false}>
        <DrawerHeader class="pr-6">
          <DrawerTitle>Order #4821</DrawerTitle>
          <DrawerDescription>Paid Oct 12 with card ending 4242.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <dl class="flex flex-col gap-2 tabular-nums">
            <div class="flex justify-between">
              <dt class="text-muted-foreground">Noise-cancelling headphones</dt>
              <dd>$249.00</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-muted-foreground">Shipping</dt>
              <dd>$0.00</dd>
            </div>
            <div class="flex justify-between font-medium">
              <dt>Total</dt>
              <dd>$249.00</dd>
            </div>
          </dl>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose as={Button} class="w-full">Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
