import { Button } from "@ashlar-ui/ui/components/button";
import { ButtonGroup } from "@ashlar-ui/ui/components/button-group";
import { Menu, MenuContent, MenuGroup, MenuItem, MenuSeparator, MenuTrigger } from "@ashlar-ui/ui/components/menu";
import { ArrowLeftIcon, ClockIcon, FlagIcon, MailIcon, MoreHorizontalIcon, StarIcon, TagIcon, TrashIcon } from "@ashlar-ui/ui/icons";

export default function ButtonGroupDemo() {
  return (
    <ButtonGroup aria-label="Message actions">
      <ButtonGroup>
        <Button variant="outline" size="icon" aria-label="Back to inbox">
          <ArrowLeftIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="outline">Archive</Button>
        <Button variant="outline">Report</Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="outline">
          <ClockIcon data-icon="inline-start" />
          Snooze
        </Button>
        <Menu align="end">
          <MenuTrigger as={Button} variant="outline" size="icon" aria-label="More actions">
            <MoreHorizontalIcon />
          </MenuTrigger>
          <MenuContent class="w-48">
            <MenuGroup>
              <MenuItem>
                <MailIcon />
                Mark as unread
              </MenuItem>
              <MenuItem>
                <StarIcon />
                Star
              </MenuItem>
              <MenuItem>
                <TagIcon />
                Add label
              </MenuItem>
              <MenuItem>
                <FlagIcon />
                Flag
              </MenuItem>
            </MenuGroup>
            <MenuSeparator />
            <MenuItem variant="destructive">
              <TrashIcon />
              Delete
            </MenuItem>
          </MenuContent>
        </Menu>
      </ButtonGroup>
    </ButtonGroup>
  );
}
