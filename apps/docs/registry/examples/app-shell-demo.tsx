import { createSignal } from "solid-js";
import { BellIcon, CloudIcon, FileIcon, HomeIcon, InboxIcon, PlusIcon, ServerIcon, SettingsIcon, SparklesIcon } from "@ashlar-ui/ui/icons";
import { NavMenuItem } from "@ashlar-ui/ui/lib/nav-menu";
import {
  AppShell,
  AppShellHeader,
  AppShellMain,
  AppShellMainHeader,
  AppShellSidebar,
  AppShellSidebarContent,
  AppShellSidebarFooter,
  AppShellSidebarGroup,
  AppShellSidebarGroupLabel,
  AppShellSidebarHeader,
  AppShellSidebarItem,
  AppShellSidebarMenu,
  AppShellTrigger,
  AppShellWindowControls,
} from "@ashlar-ui/ui/components/app-shell";
import { SearchButton } from "@ashlar-ui/ui/components/search-button";
import { UserMenu } from "@ashlar-ui/ui/components/user-menu";

export default function AppShellDemo() {
  const [page, setPage] = createSignal("home");
  const item = (id: string) => ({ active: page() === id, onClick: () => setPage(id) });
  return (
    <div class="w-full max-w-3xl">
      <AppShell variant="window" layout="floating" class="h-120 w-full">
        <AppShellHeader
          leading={
            <>
              <AppShellWindowControls tone="color" />
              <AppShellTrigger />
            </>
          }
        >
          <span class="truncate text-ui font-semibold">Northwind Studio</span>
        </AppShellHeader>
        <AppShellSidebar>
          <AppShellSidebarHeader>
            <SearchButton class="w-full group-data-[state=collapsed]/sidebar:hidden" />
          </AppShellSidebarHeader>
          <AppShellSidebarContent>
            <AppShellSidebarGroup>
              <AppShellSidebarMenu>
                <AppShellSidebarItem icon={<HomeIcon />} label="Home" shortcut="⌘1" {...item("home")} />
                <AppShellSidebarItem icon={<InboxIcon />} label="Inbox" badge={12} shortcut="⌘2" {...item("inbox")} />
                <AppShellSidebarItem icon={<SparklesIcon />} label="Agents" meta="3 live" statusDot="success" {...item("agents")} />
              </AppShellSidebarMenu>
            </AppShellSidebarGroup>
            <AppShellSidebarGroup>
              <AppShellSidebarGroupLabel
                action={
                  <button
                    type="button"
                    aria-label="New service"
                    class="grid size-6 cursor-pointer place-items-center rounded-sm text-muted-foreground outline-none hover:bg-fill-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <PlusIcon class="size-3.5" />
                  </button>
                }
              >
                Services
              </AppShellSidebarGroupLabel>
              <AppShellSidebarMenu>
                <AppShellSidebarItem icon={<ServerIcon />} label="web" meta=":5173" statusDot="success" defaultOpen>
                  <AppShellSidebarItem icon={<FileIcon />} label="Logs" {...item("web-logs")} />
                  <AppShellSidebarItem icon={<SettingsIcon />} label="Settings" {...item("web-settings")} />
                </AppShellSidebarItem>
                <AppShellSidebarItem icon={<CloudIcon />} label="emails" meta="stopped" {...item("emails")} />
              </AppShellSidebarMenu>
            </AppShellSidebarGroup>
          </AppShellSidebarContent>
          <AppShellSidebarFooter>
            <UserMenu name="Dana Chen" email="dana@northwind.dev" class="group-data-[state=collapsed]/sidebar:hidden">
              <NavMenuItem>Profile</NavMenuItem>
              <NavMenuItem variant="destructive">Sign out</NavMenuItem>
            </UserMenu>
            <AppShellSidebarMenu class="hidden group-data-[state=collapsed]/sidebar:flex">
              <AppShellSidebarItem icon={<BellIcon />} label="Notifications" />
            </AppShellSidebarMenu>
          </AppShellSidebarFooter>
        </AppShellSidebar>
        <AppShellMain>
          <AppShellMainHeader>
            <span class="text-ui font-medium capitalize">{page().replace("-", " · ")}</span>
          </AppShellMainHeader>
          <div class="flex flex-1 flex-col gap-2 p-4 text-ui text-muted-foreground">
            <p>Press ⌘B (Ctrl+B) or the sidebar button to collapse the sidebar to an icon rail.</p>
          </div>
        </AppShellMain>
      </AppShell>
    </div>
  );
}
