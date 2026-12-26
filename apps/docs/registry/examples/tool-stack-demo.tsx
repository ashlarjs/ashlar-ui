import { ToolStack } from "@ashlar-ui/ui/components/tool-stack";
import { DatabaseIcon, GitBranchIcon, MailIcon, TerminalIcon } from "@ashlar-ui/ui/icons";

export default function ToolStackDemo() {
  return (
    <div class="flex items-center gap-8">
      <ToolStack
        tools={[
          { name: "Mail", icon: MailIcon },
          { name: "Orders", icon: DatabaseIcon },
        ]}
      />
      <ToolStack
        tools={[
          { name: "Repository", icon: GitBranchIcon },
          { name: "Terminal", icon: TerminalIcon },
          { name: "Wiki" },
          { name: "Mail", icon: MailIcon },
          { name: "Orders", icon: DatabaseIcon },
        ]}
      />
    </div>
  );
}
