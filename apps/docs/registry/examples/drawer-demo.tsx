import { For } from "solid-js"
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
  type DrawerSide,
} from "@ashlar-ui/ui/components/drawer"
import { Label } from "@ashlar-ui/ui/components/label"
import { Switch } from "@ashlar-ui/ui/components/switch"

const settings = [
  { label: "Auto-approve under $50", on: true },
  { label: "Daily digest at 8:00", on: true },
  { label: "Flight status alerts", on: true },
  { label: "Price-drop watch", on: false },
]

function SideDrawer(props: { side: DrawerSide }) {
  return (
    <Drawer side={props.side}>
      <DrawerTrigger as={Button} variant="secondary">Open {props.side}</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Agent settings</DrawerTitle>
          <DrawerDescription>Choose what the assistant can do without checking with you first.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody class="flex flex-col gap-4">
          <For each={settings}>{(s) => (
            <Label class="justify-between gap-3">
              {s.label}
              <Switch defaultChecked={s.on} />
            </Label>
          )}</For>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose as={Button} variant="ghost">Cancel</DrawerClose>
          <DrawerClose as={Button}>Save changes</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

export default function DrawerDemo() {
  return (
    <div class="flex items-center gap-3">
      <SideDrawer side="left" />
      <SideDrawer side="right" />
    </div>
  );
}
