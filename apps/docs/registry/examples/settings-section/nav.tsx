import { For, createSignal } from "solid-js";
import { BellIcon, LockIcon, UserIcon } from "@ashlar-ui/ui/icons";
import { SettingsNav, SettingsNavItem } from "@ashlar-ui/ui/components/settings-section";

const PAGES = [
  { id: "profile", label: "Profile", icon: UserIcon },
  { id: "notifications", label: "Notifications", icon: BellIcon },
  { id: "security", label: "Security", icon: LockIcon },
];

/** The sub-nav between settings pages; the current page takes a neutral fill. */
export default function SettingsSectionNav() {
  const [page, setPage] = createSignal("notifications");
  return (
    <SettingsNav aria-label="Settings" class="w-52">
      <For each={PAGES}>
        {(p) => (
          <SettingsNavItem
            href={`#${p.id}`}
            isActive={page() === p.id}
            icon={<p.icon />}
            onClick={(e) => {
              e.preventDefault();
              setPage(p.id);
            }}
          >
            {p.label}
          </SettingsNavItem>
        )}
      </For>
    </SettingsNav>
  );
}
