import { CheckIcon } from "@ashlar-ui/ui/icons"
import { Button } from "@ashlar-ui/ui/components/button"
import { Menu, MenuContent, MenuGroup, MenuItem, MenuLabel, MenuSeparator, MenuTrigger } from "@ashlar-ui/ui/components/menu"

export default function MenuInset() {
  return (
    <Menu>
      <MenuTrigger as={Button} variant="secondary">Workspace</MenuTrigger>
      <MenuContent>
        <MenuGroup>
          <MenuLabel inset>Switch workspace</MenuLabel>
          <MenuItem>
            <CheckIcon />
            Northwind
          </MenuItem>
          <MenuItem inset>Acme</MenuItem>
          <MenuItem inset>Personal</MenuItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuItem inset>Create workspace…</MenuItem>
      </MenuContent>
    </Menu>
  );
}
