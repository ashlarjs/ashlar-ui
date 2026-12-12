import { For, createSignal } from "solid-js"
import { FilterIcon } from "@ashlar-ui/ui/icons"
import { Button } from "@ashlar-ui/ui/components/button"
import { Menu, MenuCheckboxItem, MenuContent, MenuGroup, MenuLabel, MenuTrigger } from "@ashlar-ui/ui/components/menu"

const columns = ["Status", "Assignee", "Due date", "Priority", "Estimate"]

export default function MenuCheckboxItems() {
  const [visible, setVisible] = createSignal<string[]>(["Status", "Assignee", "Due date"])
  return (
    <Menu>
      <MenuTrigger as={Button} variant="secondary">
        <FilterIcon data-icon="inline-start" />
        Columns ({visible().length})
      </MenuTrigger>
      <MenuContent>
        <MenuGroup>
          <MenuLabel>Show columns</MenuLabel>
          <For each={columns}>{(column) => (
            <MenuCheckboxItem
              checked={visible().includes(column)}
              onChange={(checked) =>
                setVisible((prev) => (checked ? [...prev, column] : prev.filter((c) => c !== column)))
              }
            >
              {column}
            </MenuCheckboxItem>
          )}</For>
        </MenuGroup>
      </MenuContent>
    </Menu>
  );
}
