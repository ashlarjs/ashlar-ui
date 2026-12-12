import { InboxIcon, PlusIcon } from "@ashlar-ui/ui/icons";
import { Button } from "@ashlar-ui/ui/components/button";
import { EmptyState } from "@ashlar-ui/ui/components/empty-state";

export default function EmptyStateDemo() {
  return (
    <EmptyState
      class="w-full max-w-md"
      icon={<InboxIcon />}
      title="No projects yet"
      description="Projects group your documents and the people working on them."
      action={
        <Button size="sm">
          <PlusIcon data-icon="inline-start" />
          New project
        </Button>
      }
    />
  );
}
