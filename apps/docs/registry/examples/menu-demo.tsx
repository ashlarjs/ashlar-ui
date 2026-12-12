import { createSignal } from "solid-js"
import { CopyIcon, EditIcon, LogOutIcon, MoreHorizontalIcon, SettingsIcon, TrashIcon, UserIcon } from "@ashlar-ui/ui/icons"
import { Button } from "@ashlar-ui/ui/components/button"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@ashlar-ui/ui/components/menu"

export default function MenuDemo() {
  const [notify, setNotify] = createSignal(true)
  const [density, setDensity] = createSignal("comfortable")
  return (
    <div class="flex items-center gap-3">
      <Menu>
        <MenuTrigger as={Button} variant="secondary">
          <UserIcon data-icon="inline-start" />
          Account
        </MenuTrigger>
        <MenuContent class="w-56">
          <MenuGroup>
            <MenuLabel>sam@example.com</MenuLabel>
            <MenuItem>
              <UserIcon />
              Profile
              <MenuShortcut>⌘P</MenuShortcut>
            </MenuItem>
            <MenuItem>
              <SettingsIcon />
              Settings
              <MenuShortcut>⌘,</MenuShortcut>
            </MenuItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuCheckboxItem checked={notify()} onChange={setNotify}>
            Notifications
          </MenuCheckboxItem>
          <MenuSub>
            <MenuSubTrigger>Density</MenuSubTrigger>
            <MenuSubContent>
              <MenuRadioGroup value={density()} onChange={setDensity}>
                <MenuRadioItem value="compact">Compact</MenuRadioItem>
                <MenuRadioItem value="comfortable">Comfortable</MenuRadioItem>
                <MenuRadioItem value="spacious">Spacious</MenuRadioItem>
              </MenuRadioGroup>
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuItem>
            <LogOutIcon class="rtl:-scale-x-100" />
            Sign out
          </MenuItem>
        </MenuContent>
      </Menu>

      <Menu align="end">
        <MenuTrigger as={Button} variant="ghost" size="icon" aria-label="More">
          <MoreHorizontalIcon />
        </MenuTrigger>
        <MenuContent>
          <MenuItem>
            <EditIcon />
            Rename
          </MenuItem>
          <MenuItem>
            <CopyIcon />
            Duplicate
          </MenuItem>
          <MenuSeparator />
          <MenuItem variant="destructive">
            <TrashIcon />
            Delete
          </MenuItem>
        </MenuContent>
      </Menu>
    </div>
  );
}
