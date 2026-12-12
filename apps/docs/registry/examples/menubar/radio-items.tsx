import { createSignal } from "solid-js"
import {
  Menubar,
  MenubarContent,
  MenubarGroup,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarTrigger,
} from "@ashlar-ui/ui/components/menubar"

export default function MenubarRadioItems() {
  const [sort, setSort] = createSignal("modified")
  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>Sort</MenubarTrigger>
        <MenubarContent>
          <MenubarGroup>
            <MenubarLabel>Sort by</MenubarLabel>
            <MenubarRadioGroup value={sort()} onChange={setSort}>
              <MenubarRadioItem value="name">Name</MenubarRadioItem>
              <MenubarRadioItem value="modified">Date modified</MenubarRadioItem>
              <MenubarRadioItem value="size">Size</MenubarRadioItem>
            </MenubarRadioGroup>
          </MenubarGroup>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}
