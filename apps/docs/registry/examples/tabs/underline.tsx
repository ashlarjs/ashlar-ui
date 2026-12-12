import { Tabs, TabsList, TabsPanel, TabsTab } from "@ashlar-ui/ui/components/tabs"

export default function TabsUnderline() {
  return (
    <Tabs defaultValue="overview" class="w-full max-w-md">
      <TabsList variant="underline">
        <TabsTab value="overview">Overview</TabsTab>
        <TabsTab value="activity">Activity</TabsTab>
        <TabsTab value="settings">Settings</TabsTab>
      </TabsList>
      <TabsPanel value="overview" class="text-sm text-muted-foreground">
        Three deploys and one open incident this week.
      </TabsPanel>
      <TabsPanel value="activity" class="text-sm text-muted-foreground">
        Mia merged two pull requests an hour ago.
      </TabsPanel>
      <TabsPanel value="settings" class="text-sm text-muted-foreground">
        Notifications go to the team channel.
      </TabsPanel>
    </Tabs>
  );
}
