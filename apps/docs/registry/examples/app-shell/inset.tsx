import { FolderIcon, HomeIcon, SettingsIcon } from "@ashlar-ui/ui/icons";
import {
  AppShell,
  AppShellMain,
  AppShellMainHeader,
  AppShellSidebar,
  AppShellSidebarContent,
  AppShellSidebarHeader,
  AppShellSidebarItem,
  AppShellSidebarMenu,
} from "@ashlar-ui/ui/components/app-shell";
import { WorkspaceSwitcher } from "@ashlar-ui/ui/components/workspace-switcher";

const workspaces = [
  { id: "northwind", name: "Northwind", plan: "Team" },
  { id: "acme", name: "Acme Robotics", plan: "Enterprise" },
];

export default function AppShellInset() {
  return (
    <div class="w-full max-w-3xl">
      <AppShell variant="window" layout="inset" class="h-96 w-full">
        <AppShellSidebar>
          <AppShellSidebarHeader>
            <WorkspaceSwitcher workspaces={workspaces} value="northwind" onValueChange={() => {}} />
          </AppShellSidebarHeader>
          <AppShellSidebarContent>
            <AppShellSidebarMenu>
              <AppShellSidebarItem icon={<HomeIcon />} label="Overview" href="#overview" active />
              <AppShellSidebarItem icon={<FolderIcon />} label="Projects" href="#projects" />
              <AppShellSidebarItem icon={<SettingsIcon />} label="Settings" href="#settings" />
            </AppShellSidebarMenu>
          </AppShellSidebarContent>
        </AppShellSidebar>
        <AppShellMain>
          <AppShellMainHeader trigger>
            <span class="text-ui font-medium">Overview</span>
          </AppShellMainHeader>
          <div class="p-4 text-ui text-muted-foreground">The main content sits in an inset panel; the trigger lives in its header.</div>
        </AppShellMain>
      </AppShell>
    </div>
  );
}
