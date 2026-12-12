import { For, createSignal } from "solid-js"
import { SortIcon } from "@ashlar-ui/ui/icons"
import { Button } from "@ashlar-ui/ui/components/button"
import { Menu, MenuContent, MenuGroup, MenuLabel, MenuRadioGroup, MenuRadioItem, MenuTrigger } from "@ashlar-ui/ui/components/menu"

const options = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "name", label: "Name A–Z" },
  { value: "size", label: "Largest first" },
]

export default function MenuRadioItems() {
  const [sort, setSort] = createSignal("newest")
  const current = () => options.find((o) => o.value === sort())
  return (
    <Menu>
      <MenuTrigger as={Button} variant="secondary">
        <SortIcon data-icon="inline-start" />
        {current()?.label}
      </MenuTrigger>
      <MenuContent>
        <MenuGroup>
          <MenuLabel>Sort files</MenuLabel>
          <MenuRadioGroup value={sort()} onChange={setSort}>
            <For each={options}>{(o) => (
              <MenuRadioItem value={o.value}>
                {o.label}
              </MenuRadioItem>
            )}</For>
          </MenuRadioGroup>
        </MenuGroup>
      </MenuContent>
    </Menu>
  );
}
