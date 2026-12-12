import { DownloadIcon, EditIcon, LinkIcon, MoreVerticalIcon, TrashIcon } from "@ashlar-ui/ui/icons"
import { Button } from "@ashlar-ui/ui/components/button"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuShortcut, MenuTrigger } from "@ashlar-ui/ui/components/menu"

export default function MenuDisabledAndDestructive() {
  return (
    <Menu align="end">
      <MenuTrigger as={Button} variant="secondary" size="icon" aria-label="Invoice actions">
        <MoreVerticalIcon />
      </MenuTrigger>
      <MenuContent>
        <MenuItem>
          <DownloadIcon />
          Download PDF
          <MenuShortcut>⌘D</MenuShortcut>
        </MenuItem>
        <MenuItem>
          <LinkIcon />
          Copy payment link
        </MenuItem>
        <MenuItem disabled>
          <EditIcon />
          Edit (already paid)
        </MenuItem>
        <MenuSeparator />
        <MenuItem variant="destructive">
          <TrashIcon />
          Void invoice
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
