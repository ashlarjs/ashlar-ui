import { LogOutIcon, SettingsIcon, UserIcon } from "@ashlar-ui/ui/icons";
import { NavMenuGroup, NavMenuItem, NavMenuSeparator } from "@ashlar-ui/ui/lib/nav-menu";
import { UserMenu } from "@ashlar-ui/ui/components/user-menu";

export default function UserMenuDemo() {
  return (
    <div class="w-60 frame-3xl frame-p-2 bg-shell">
      <UserMenu name="Dana Chen" email="dana@northwind.dev" side="bottom">
        <NavMenuGroup>
          <NavMenuItem>
            <UserIcon />
            Profile
          </NavMenuItem>
          <NavMenuItem>
            <SettingsIcon />
            Settings
          </NavMenuItem>
        </NavMenuGroup>
        <NavMenuSeparator />
        <NavMenuItem variant="destructive">
          <LogOutIcon class="rtl:-scale-x-100" />
          Sign out
        </NavMenuItem>
      </UserMenu>
    </div>
  );
}
