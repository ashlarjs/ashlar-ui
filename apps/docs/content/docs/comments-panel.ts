import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Filter discussions, post a reply and resolve a thread."],
  usage: {
    imports: 'import { CommentsPanel } from "@/components/ui/comments-panel"',
    code: "<CommentsPanel comments={comments} />",
  },
  examples: [],
  api: [
    {
      name: "CommentsPanel",
      props: [
        {
          name: "comments",
          type: "CommentItem[]",
          required: true,
        },
        {
          name: "filter",
          type: "CommentFilter",
        },
        {
          name: "activeAnchor",
          type: "string",
        },
        {
          name: "labels",
          type: "Partial<CommentsPanelLabels>",
        },
        {
          name: "class",
          type: "string",
        },
        {
          name: "onFilterChange",
          type: "(filter: CommentFilter) => void",
        },
        {
          name: "onRunCommand",
          type: "(commentId: string, command: string) => void",
        },
        {
          name: "onToggleResolve",
          type: "(commentId: string, resolved: boolean) => void",
        },
        {
          name: "onSubmit",
          type: "(body: string, isCommand: boolean) => void",
        },
      ],
    },
    {
      name: "CommentCommand",
      props: [
        {
          name: "raw",
          type: "string",
          required: true,
        },
        {
          name: "target",
          type: "string",
        },
        {
          name: "status",
          type: "CommandStatus",
          required: true,
        },
        {
          name: "summary",
          type: "string",
        },
      ],
    },
    {
      name: "CommentItem",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "author",
          type: "string",
          required: true,
        },
        {
          name: "role",
          type: "string",
        },
        {
          name: "timestamp",
          type: "string",
          required: true,
        },
        {
          name: "anchor",
          type: "string",
        },
        {
          name: "body",
          type: "string",
          required: true,
        },
        {
          name: "command",
          type: "CommentCommand",
        },
        {
          name: "resolved",
          type: "boolean",
          required: true,
        },
      ],
    },
    {
      name: "CommentsPanelLabels",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "openCount",
          type: "string",
          required: true,
        },
        {
          name: "filterAll",
          type: "string",
          required: true,
        },
        {
          name: "filterOpen",
          type: "string",
          required: true,
        },
        {
          name: "filterResolved",
          type: "string",
          required: true,
        },
        {
          name: "filterCommands",
          type: "string",
          required: true,
        },
        {
          name: "resolvedBadge",
          type: "string",
          required: true,
        },
        {
          name: "resolveAction",
          type: "string",
          required: true,
        },
        {
          name: "reopenAction",
          type: "string",
          required: true,
        },
        {
          name: "runCommand",
          type: "string",
          required: true,
        },
        {
          name: "runningCommand",
          type: "string",
          required: true,
        },
        {
          name: "rerunCommand",
          type: "string",
          required: true,
        },
        {
          name: "appliedBadge",
          type: "string",
          required: true,
        },
        {
          name: "failedBadge",
          type: "string",
          required: true,
        },
        {
          name: "emptyState",
          type: "string",
          required: true,
        },
        {
          name: "composerPlaceholder",
          type: "string",
          required: true,
        },
        {
          name: "insertEditAction",
          type: "string",
          required: true,
        },
        {
          name: "commandDetected",
          type: "string",
          required: true,
        },
        {
          name: "submitAction",
          type: "string",
          required: true,
        },
        {
          name: "anchorPrefix",
          type: "string",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
