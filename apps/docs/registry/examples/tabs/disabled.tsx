import { Tabs, TabsList, TabsPanel, TabsTab } from "@ashlar-ui/ui/components/tabs"

export default function TabsDisabled() {
  return (
    <Tabs defaultValue="overview" class="items-center">
      <TabsList>
        <TabsTab value="overview">Overview</TabsTab>
        <TabsTab value="billing">Billing</TabsTab>
        <TabsTab value="audit" disabled>
          Audit log
        </TabsTab>
      </TabsList>
      <TabsPanel value="overview" class="text-sm text-muted-foreground">
        Members, storage and recent activity.
      </TabsPanel>
      <TabsPanel value="billing" class="text-sm text-muted-foreground">
        Invoices and the card on file.
      </TabsPanel>
      <TabsPanel value="audit" class="text-sm text-muted-foreground">
        Available on the Business plan.
      </TabsPanel>
    </Tabs>
  );
}
