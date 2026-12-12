import { createSignal } from "solid-js";
import { CalendarDaysIcon, ChartIcon, HomeIcon, InboxIcon, UsersIcon } from "@ashlar-ui/ui/icons";
import {
  AppShell,
  AppShellHeader,
  AppShellMain,
  AppShellSidebar,
  AppShellSidebarContent,
  AppShellSidebarGroup,
  AppShellSidebarGroupLabel,
  AppShellSidebarItem,
  AppShellSidebarMenu,
} from "@ashlar-ui/ui/components/app-shell";

export default function AppShellCollapsed() {
  const [page, setPage] = createSignal("inbox");
  const item = (id: string) => ({ active: page() === id, onClick: () => setPage(id) });
  return (
    <div class="w-full max-w-3xl">
      <AppShell variant="window" layout="split" defaultOpen={false} class="h-96 w-full">
        <AppShellHeader>
          <span class="text-ui font-semibold">Mail</span>
        </AppShellHeader>
        <AppShellSidebar>
          <AppShellSidebarContent>
            <AppShellSidebarGroup>
              <AppShellSidebarMenu>
                <AppShellSidebarItem icon={<HomeIcon />} label="Home" {...item("home")} />
                <AppShellSidebarItem icon={<InboxIcon />} label="Inbox" badge={4} statusDot="info" {...item("inbox")} />
                <AppShellSidebarItem icon={<CalendarDaysIcon />} label="Calendar" {...item("calendar")} />
              </AppShellSidebarMenu>
            </AppShellSidebarGroup>
            <AppShellSidebarGroup>
              <AppShellSidebarGroupLabel>Team</AppShellSidebarGroupLabel>
              <AppShellSidebarMenu>
                <AppShellSidebarItem icon={<UsersIcon />} label="People" {...item("people")} />
                <AppShellSidebarItem icon={<ChartIcon />} label="Reports" {...item("reports")} />
              </AppShellSidebarMenu>
            </AppShellSidebarGroup>
          </AppShellSidebarContent>
        </AppShellSidebar>
        <AppShellMain>
          <div class="p-4 text-ui text-muted-foreground">Collapsed rows keep their icon; hover or focus one for its name.</div>
        </AppShellMain>
      </AppShell>
    </div>
  );
}
