import { LogOutIcon } from "@ashlar-ui/ui/icons";
import { NavMenuItem } from "@ashlar-ui/ui/lib/nav-menu";
import { UserMenu } from "@ashlar-ui/ui/components/user-menu";

export default function UserMenuCompact() {
  return (
    <UserMenu name="Kenji Sato" email="kenji@northwind.dev" variant="compact" side="bottom" align="end">
      <NavMenuItem variant="destructive">
        <LogOutIcon class="rtl:-scale-x-100" />
        Sign out
      </NavMenuItem>
    </UserMenu>
  );
}
