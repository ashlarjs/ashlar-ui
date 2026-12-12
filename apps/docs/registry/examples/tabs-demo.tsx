import { ChartIcon, ChatIcon, ListIcon } from "@ashlar-ui/ui/icons"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ashlar-ui/ui/components/tabs"

export default function TabsDemo() {
  return (
    <Tabs defaultValue="chat" class="items-center">
      <TabsList>
        <TabsTab value="chat">
          <ChatIcon />
          Chat
        </TabsTab>
        <TabsTab value="tasks">
          <ListIcon />
          Tasks
        </TabsTab>
        <TabsTab value="stats">
          <ChartIcon />
          Stats
        </TabsTab>
      </TabsList>
      <TabsPanel value="chat" class="text-sm text-muted-foreground">Conversations with your agent.</TabsPanel>
      <TabsPanel value="tasks" class="text-sm text-muted-foreground">Everything running in the background.</TabsPanel>
      <TabsPanel value="stats" class="text-sm text-muted-foreground">Usage this week.</TabsPanel>
    </Tabs>
  );
}
