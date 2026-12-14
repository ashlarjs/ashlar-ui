import { FolderIcon, FolderOpenIcon, InboxIcon, SendIcon, TrashIcon } from "@ashlar-ui/ui/icons";
import { TreeView, type TreeNode } from "@ashlar-ui/ui/components/tree-view";

export default function TreeViewNoGuides() {
  const ITEMS: TreeNode[] = [
    { id: "inbox", label: "Inbox", icon: <InboxIcon />, meta: "12" },
    { id: "sent", label: "Sent", icon: <SendIcon /> },
    { id: "projects", label: "Projects", icon: <FolderIcon />, openIcon: <FolderOpenIcon />, children: [
      { id: "q4", label: "Q4 launch", icon: <FolderIcon />, openIcon: <FolderOpenIcon />, children: [] },
      { id: "hiring", label: "Hiring", icon: <FolderIcon />, openIcon: <FolderOpenIcon />, meta: "3", children: [] },
    ] },
    { id: "trash", label: "Trash", icon: <TrashIcon />, disabled: true },
  ];
  return <TreeView aria-label="Mailboxes" class="w-64" items={ITEMS} guides={false} defaultExpanded={["projects", "q4"]} defaultSelected="inbox" emptyText="No messages" />;
}
