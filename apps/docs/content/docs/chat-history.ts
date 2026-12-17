import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["The list of past conversations beside a chat."],
  whenNotToUse: ["App navigation: use `Sidebar`.", "Files and folders: use `FileTree`."],
  accessibility: [
    "A `nav` named \"Chat history\"; the open chat has `aria-current=\"page\"`.",
    "Unread is a dot with hidden text, not colour alone.",
    "Each row's menu button is named after the chat and shows on hover or keyboard focus.",
    "Rename edits in place: Enter saves, Escape cancels.",
    "A virtualized list renders only the rows in view, so Tab walks the rendered rows; scroll to reach the rest.",
  ],
  usage: {
    imports: `import { ChatHistory } from "@/components/ui/chat-history"`,
    code: `<ChatHistory threads={threads()} activeId={id()} onSelect={open} onNewChat={start} />`,
  },
  examples: [
    {
      id: "long-list",
      title: "Long list",
      description: "Two thousand threads. Past 100, only the rows in view render.",
    },
  ],
  api: [
    {
      name: "ChatHistory",
      extends: "nav",
      props: [
        { name: "threads", type: "ChatThread[]", required: true, description: "{ id, title, updatedAt, unread? }" },
        { name: "activeId", type: "string" },
        { name: "onSelect", type: "(id: string) => void", required: true },
        { name: "onNewChat", type: "() => void", description: "Shows the New chat button." },
        { name: "onRename", type: "(id: string, title: string) => void", description: "Adds Rename to each row's menu." },
        { name: "onToggleUnread", type: "(id: string) => void", description: "Adds Mark as unread / read." },
        { name: "onDelete", type: "(id: string) => void", description: "Adds Delete." },
        { name: "disabled", type: "boolean", description: "Block switching, e.g. while a reply streams." },
        { name: "footer", type: "JSX.Element", description: "Pinned under the list." },
        { name: "labels", type: "ChatHistoryLabels" },
        { name: "virtualized", type: "boolean", default: "threads > 100", description: "Render only the rows in view." },
      ],
    },
  ],
} satisfies ComponentDoc;
