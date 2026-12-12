import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A list, table or search with nothing in it, and what to do next.",
  ],
  whenNotToUse: [
    "Content still loading: use `Skeleton`.",
    "An error: use `Alert`.",
  ],
  accessibility: [
    "The title is an `h3`; pass your own `EmptyStateTitle` to change the level. The action follows it in tab order.",
  ],
  usage: {
    imports: `import { EmptyState } from "@/components/ui/empty-state"`,
    code: `<EmptyState icon={<InboxIcon />} title="No projects yet" action={<Button>New project</Button>} />`,
  },
  examples: [{ id: "parts", title: "Composed from parts" }],
  api: [
    {
      name: "EmptyState",
      extends: "div",
      props: [
        {
          name: "variant",
          type: '"Bare" | "default" | "outline" | "outline" | "muted"',
          default: '"default"',
        },
        {
          name: "size",
          type: '"xs" | "sm" | "default" | "lg"',
          default: '"default"',
        },
        {
          name: "icon",
          type: "JSX.Element",
          description: "Glyph shown in a raised chip above the title.",
        },
        {
          name: "title",
          type: "JSX.Element",
          description: 'What is empty, e.g. "No schedules yet".',
        },
        {
          name: "description",
          type: "JSX.Element",
          description:
            "One line on what will show up here, or how to get there.",
        },
        {
          name: "action",
          type: "JSX.Element",
          description:
            "The first step, usually a small Button; several sit in a row and wrap.",
        },
        {
          name: "tall",
          type: "boolean",
          description:
            "Fill the parent's height and centre in it, for a list area that keeps its size.",
        },
      ],
    },
    {
      name: "EmptyStateIcon",
      props: [],
    },
    {
      name: "EmptyStateTitle",
      props: [],
    },
    {
      name: "EmptyStateDescription",
      props: [],
    },
    {
      name: "EmptyStateActions",
      props: [],
    },
  ],
} satisfies ComponentDoc;
