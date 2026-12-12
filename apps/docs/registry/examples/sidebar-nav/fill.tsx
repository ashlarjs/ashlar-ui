import { For } from "solid-js"
import { CalendarDaysIcon, ChartIcon, HomeIcon, InboxIcon, SettingsIcon } from "@ashlar-ui/ui/icons"
import { SidebarNav, SidebarNavContent, SidebarNavLink, SidebarNavList, SidebarNavSection } from "@ashlar-ui/ui/components/sidebar-nav"

const pages = [
  { label: "Overview", icon: HomeIcon },
  { label: "Inbox", icon: InboxIcon, active: true },
  { label: "Calendar", icon: CalendarDaysIcon },
  { label: "Reports", icon: ChartIcon },
]

export default function SidebarNavFill() {
  return (
    <div class="flex h-72 w-60 flex-col overflow-hidden rounded-xl bg-background shadow-raised">
      <SidebarNav variant="fill">
        <SidebarNavContent aria-label="Workspace" class="pt-3">
          <SidebarNavSection label="Workspace" collapsible={false}>
            <SidebarNavList>
              <For each={pages}>
                {(p) => (
                  <SidebarNavLink href="#" icon={<p.icon />} active={p.active}>
                    {p.label}
                  </SidebarNavLink>
                )}
              </For>
            </SidebarNavList>
          </SidebarNavSection>
          <SidebarNavSection label="Account" collapsible={false}>
            <SidebarNavList>
              <SidebarNavLink href="#" icon={<SettingsIcon />}>
                Settings
              </SidebarNavLink>
            </SidebarNavList>
          </SidebarNavSection>
        </SidebarNavContent>
      </SidebarNav>
    </div>
  );
}
