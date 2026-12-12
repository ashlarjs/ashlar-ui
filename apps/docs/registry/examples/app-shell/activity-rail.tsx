import { createSignal } from "solid-js";
import { FileIcon, FolderIcon, GitBranchIcon, MessageSquareIcon, SearchIcon, SettingsIcon } from "@ashlar-ui/ui/icons";
import {
  AppShell,
  AppShellHeader,
  AppShellMain,
  AppShellRail,
  AppShellRailGroup,
  AppShellRailItem,
  AppShellRailSpacer,
  AppShellSidebar,
  AppShellSidebarContent,
  AppShellSidebarGroup,
  AppShellSidebarGroupLabel,
  AppShellSidebarItem,
  AppShellSidebarMenu,
} from "@ashlar-ui/ui/components/app-shell";

export default function AppShellActivityRail() {
  const [view, setView] = createSignal("files");
  const rail = (
    <AppShellRail>
      <AppShellRailGroup>
        <AppShellRailItem label="Files" icon={<FolderIcon />} shortcut="⇧⌘E" active={view() === "files"} onClick={() => setView("files")} />
        <AppShellRailItem label="Search" icon={<SearchIcon />} shortcut="⇧⌘F" active={view() === "search"} onClick={() => setView("search")} />
        <AppShellRailItem label="Source control" icon={<GitBranchIcon />} badge={3} active={view() === "git"} onClick={() => setView("git")} />
        <AppShellRailItem label="Chat" icon={<MessageSquareIcon />} badge active={view() === "chat"} onClick={() => setView("chat")} />
      </AppShellRailGroup>
      <AppShellRailSpacer />
      <AppShellRailItem label="Settings" icon={<SettingsIcon />} />
    </AppShellRail>
  );
  return (
    <div class="w-full max-w-3xl">
      <AppShell variant="window" layout="split" class="h-96 w-full">
        <AppShellHeader>
          <span class="text-ui font-semibold">atlas-editor</span>
        </AppShellHeader>
        <AppShellSidebar rail={rail}>
          <AppShellSidebarContent>
            <AppShellSidebarGroup>
              <AppShellSidebarGroupLabel>Explorer</AppShellSidebarGroupLabel>
              <AppShellSidebarMenu>
                <AppShellSidebarItem icon={<FileIcon />} label="index.ts" active />
                <AppShellSidebarItem icon={<FileIcon />} label="router.ts" />
                <AppShellSidebarItem icon={<FileIcon />} label="README.md" />
              </AppShellSidebarMenu>
            </AppShellSidebarGroup>
          </AppShellSidebarContent>
        </AppShellSidebar>
        <AppShellMain>
          <div class="p-4 text-ui text-muted-foreground">The rail stays when the sidebar collapses (⌘B).</div>
        </AppShellMain>
      </AppShell>
    </div>
  );
}
