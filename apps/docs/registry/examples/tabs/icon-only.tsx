import { GridIcon, ListIcon } from "@ashlar-ui/ui/icons"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ashlar-ui/ui/components/tabs"

export default function TabsIconOnly() {
  return (
    <Tabs defaultValue="grid" class="items-center">
      <TabsList>
        <TabsTab value="grid" iconOnly aria-label="Grid view">
          <GridIcon />
        </TabsTab>
        <TabsTab value="list" iconOnly aria-label="List view">
          <ListIcon />
        </TabsTab>
      </TabsList>
      <TabsPanel value="grid" class="text-sm text-muted-foreground">
        12 photos shown as tiles.
      </TabsPanel>
      <TabsPanel value="list" class="text-sm text-muted-foreground">
        12 photos shown with names and sizes.
      </TabsPanel>
    </Tabs>
  );
}
