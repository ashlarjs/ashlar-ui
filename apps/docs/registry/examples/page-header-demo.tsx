import { PlusIcon } from "@ashlar-ui/ui/icons";
import { Button } from "@ashlar-ui/ui/components/button";
import {
  PageHeader,
  PageHeaderActions,
  PageHeaderContent,
  PageHeaderDescription,
  PageHeaderEyebrow,
  PageHeaderTitle,
} from "@ashlar-ui/ui/components/page-header";

export default function PageHeaderDemo() {
  return (
    <PageHeader class="w-full max-w-2xl">
      <PageHeaderContent>
        <PageHeaderEyebrow>Workspace · Settings</PageHeaderEyebrow>
        <PageHeaderTitle>Members</PageHeaderTitle>
        <PageHeaderDescription>People who can open this workspace and what they can change.</PageHeaderDescription>
      </PageHeaderContent>
      <PageHeaderActions>
        <Button variant="secondary" size="sm">Export</Button>
        <Button size="sm">
          <PlusIcon data-icon="inline-start" />
          Invite
        </Button>
      </PageHeaderActions>
    </PageHeader>
  );
}
