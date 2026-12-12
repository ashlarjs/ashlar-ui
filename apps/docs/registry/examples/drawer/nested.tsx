import { Button } from "@ashlar-ui/ui/components/button"
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerNested,
  DrawerTitle,
  DrawerTrigger,
} from "@ashlar-ui/ui/components/drawer"

export default function DrawerNestedDemo() {
  return (
    <Drawer>
      <DrawerTrigger as={Button} variant="secondary">
        Invoice INV-2041
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Invoice INV-2041</DrawerTitle>
          <DrawerDescription>Halden & Co · due 14 Jan</DrawerDescription>
        </DrawerHeader>
        <DrawerBody class="flex flex-col gap-3 text-muted-foreground">
          <p>3 line items, $4,280.00 total.</p>
          <DrawerNested>
            <DrawerTrigger as={Button} variant="secondary" class="w-fit">
              Edit billing contact
            </DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>Billing contact</DrawerTitle>
                <DrawerDescription>The invoice behind steps back while this one is open.</DrawerDescription>
              </DrawerHeader>
              <DrawerBody class="text-muted-foreground">Mara Lindqvist · accounts@halden.co</DrawerBody>
              <DrawerFooter>
                <DrawerClose as={Button}>Done</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </DrawerNested>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  )
}
