import { createSignal } from "solid-js";
import { CreditCardIcon, SettingsIcon } from "@ashlar-ui/ui/icons";
import { NavMenuItem } from "@ashlar-ui/ui/lib/nav-menu";
import { UserMenu } from "@ashlar-ui/ui/components/user-menu";

const steps = ["Add a photo", "Verify your email", "Invite a teammate", "Connect a repository"];

export default function UserMenuSetup() {
  const [done, setDone] = createSignal(1);
  return (
    <div class="w-64 frame-2xl frame-p-2 surface-card">
      <UserMenu
        name="Dana Chen"
        email="dana@northwind.dev"
        side="bottom"
        setup={{ done: done(), total: steps.length, next: steps[done()], onContinue: () => setDone((d) => Math.min(d + 1, steps.length)) }}
      >
        <NavMenuItem>
          <SettingsIcon />
          Settings
        </NavMenuItem>
        <NavMenuItem>
          <CreditCardIcon />
          Billing
        </NavMenuItem>
      </UserMenu>
    </div>
  );
}
