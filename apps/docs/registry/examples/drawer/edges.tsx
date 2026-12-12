import { Button } from "@ashlar-ui/ui/components/button"
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  type DrawerSide,
} from "@ashlar-ui/ui/components/drawer"

function EdgeDrawer(props: { side: DrawerSide }) {
  return (
    <Drawer side={props.side}>
      <DrawerTrigger as={Button} variant="secondary" class="capitalize">
        {props.side}
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Filters</DrawerTitle>
          <DrawerDescription>Drag it back toward the {props.side} edge, or flick it, to close.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody class="text-muted-foreground">Status, owner and date range go here.</DrawerBody>
      </DrawerContent>
    </Drawer>
  )
}

export default function DrawerEdges() {
  return (
    <div class="grid grid-cols-2 gap-2">
      <EdgeDrawer side="top" />
      <EdgeDrawer side="bottom" />
      <EdgeDrawer side="left" />
      <EdgeDrawer side="right" />
    </div>
  )
}
