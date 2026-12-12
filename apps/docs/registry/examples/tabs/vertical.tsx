import { Tabs, TabsList, TabsPanel, TabsTab } from "@ashlar-ui/ui/components/tabs"

export default function TabsVertical() {
  return (
    <Tabs defaultValue="general" orientation="vertical" class="w-full max-w-md gap-4">
      <TabsList>
        <TabsTab value="general">General</TabsTab>
        <TabsTab value="notifications">Notifications</TabsTab>
        <TabsTab value="security">Security</TabsTab>
      </TabsList>
      <TabsPanel value="general" class="text-sm text-pretty text-muted-foreground">
        Your name, language and time zone.
      </TabsPanel>
      <TabsPanel value="notifications" class="text-sm text-pretty text-muted-foreground">
        Choose which updates reach your inbox.
      </TabsPanel>
      <TabsPanel value="security" class="text-sm text-pretty text-muted-foreground">
        Passwords, passkeys and signed-in devices.
      </TabsPanel>
    </Tabs>
  );
}
