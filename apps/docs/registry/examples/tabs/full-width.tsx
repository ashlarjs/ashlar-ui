import { Tabs, TabsList, TabsPanel, TabsTab } from "@ashlar-ui/ui/components/tabs"

export default function TabsFullWidth() {
  return (
    <Tabs defaultValue="sign-in" class="w-full max-w-sm">
      <TabsList class="w-full">
        <TabsTab value="sign-in" class="flex-1">
          Sign in
        </TabsTab>
        <TabsTab value="create" class="flex-1">
          Create account
        </TabsTab>
      </TabsList>
      <TabsPanel value="sign-in" class="text-sm text-muted-foreground">
        Welcome back. Use the email you signed up with.
      </TabsPanel>
      <TabsPanel value="create" class="text-sm text-muted-foreground">
        It takes under a minute, and no card is needed.
      </TabsPanel>
    </Tabs>
  );
}
