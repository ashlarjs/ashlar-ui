import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Manage saved memories by category and edit entries in place."],
  usage: {
    imports: 'import { MemoryPanel } from "@/components/ui/memory-panel"',
    code: "<MemoryPanel enabled={enabled} memories={memories} />",
  },
  examples: [],
  api: [
    {
      name: "MemoryPanel",
      props: [
        {
          name: "enabled",
          type: "boolean",
          required: true,
        },
        {
          name: "memories",
          type: "MemoryItem[]",
          required: true,
        },
        {
          name: "categories",
          type: "string[]",
        },
        {
          name: "activeCategory",
          type: "string",
        },
        {
          name: "undoItem",
          type: "MemoryItem | null",
        },
        {
          name: "labels",
          type: "Partial<MemoryPanelLabels>",
        },
        {
          name: "class",
          type: "string",
        },
        {
          name: "onToggleEnabled",
          type: "(enabled: boolean) => void",
        },
        {
          name: "onCategoryChange",
          type: "(category: string) => void",
        },
        {
          name: "onEdit",
          type: "(id: string, content: string) => void",
        },
        {
          name: "onTogglePause",
          type: "(id: string, paused: boolean) => void",
        },
        {
          name: "onForget",
          type: "(id: string) => void",
        },
        {
          name: "onUndo",
          type: "(item: MemoryItem) => void",
        },
        {
          name: "onDismissUndo",
          type: "() => void",
        },
      ],
    },
    {
      name: "MemoryItem",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "category",
          type: "string",
          required: true,
        },
        {
          name: "content",
          type: "string",
          required: true,
        },
        {
          name: "paused",
          type: "boolean",
          required: true,
        },
        {
          name: "updatedAt",
          type: "string",
        },
      ],
    },
    {
      name: "MemoryPanelLabels",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "masterOn",
          type: "string",
          required: true,
        },
        {
          name: "masterOff",
          type: "string",
          required: true,
        },
        {
          name: "masterPausedNotice",
          type: "string",
          required: true,
        },
        {
          name: "allCategories",
          type: "string",
          required: true,
        },
        {
          name: "editAction",
          type: "string",
          required: true,
        },
        {
          name: "saveAction",
          type: "string",
          required: true,
        },
        {
          name: "cancelAction",
          type: "string",
          required: true,
        },
        {
          name: "pauseAction",
          type: "string",
          required: true,
        },
        {
          name: "resumeAction",
          type: "string",
          required: true,
        },
        {
          name: "forgetAction",
          type: "string",
          required: true,
        },
        {
          name: "pausedBadge",
          type: "string",
          required: true,
        },
        {
          name: "emptyState",
          type: "string",
          required: true,
        },
        {
          name: "trayActiveSuffix",
          type: "string",
          required: true,
        },
        {
          name: "trayPausedSuffix",
          type: "string",
          required: true,
        },
        {
          name: "forgottenPrefix",
          type: "string",
          required: true,
        },
        {
          name: "undoAction",
          type: "string",
          required: true,
        },
        {
          name: "dismissAction",
          type: "string",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
