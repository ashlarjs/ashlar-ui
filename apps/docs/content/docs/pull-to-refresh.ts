import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Touch-first lists, such as an inbox, that readers refresh by pulling.",
  ],
  whenNotToUse: [
    "Desktop pages: add a refresh button too, since pointers cannot pull.",
  ],
  accessibility: [
    "Pull is a gesture only; pair it with a visible refresh action.",
    "The spinner is a status announced while refreshing.",
  ],
  usage: {
    imports: `import { PullToRefresh } from "@/components/ui/pull-to-refresh"`,
    code: `<PullToRefresh onRefresh={reload}>…</PullToRefresh>`,
  },
  examples: [],
  api: [
    {
      name: "PullToRefresh",
      props: [
        {
          name: "onRefresh",
          type: "() => void | Promise<void>",
          description:
            "Runs once the pull passes the threshold and is released. Return a promise to hold the spinner.",
          required: true,
        },
        {
          name: "refreshing",
          type: "boolean",
          description:
            "Keep the spinner showing while a refresh you manage runs.",
        },
        {
          name: "disabled",
          type: "boolean",
        },
        {
          name: "threshold",
          type: "number",
          default: "64",
          description: "Resisted pull distance (px) that arms the refresh.",
        },
        {
          name: "maxPull",
          type: "number",
          default: "120",
          description: "Ceiling of the resisted pull (px).",
        },
        {
          name: "holdDistance",
          type: "number",
          default: "56",
          description: "Content offset (px) while refreshing.",
        },
        {
          name: "pullingLabel",
          type: "JSX.Element",
        },
        {
          name: "releaseLabel",
          type: "JSX.Element",
        },
        {
          name: "refreshingLabel",
          type: "JSX.Element",
        },
        {
          name: "onStatusChange",
          type: '(status: "idle" | "pulling" | "ready" | "refreshing") => void',
          description: "Called whenever the gesture status changes.",
        },
        {
          name: "contentClass",
          type: "string",
          description: "Classes for the content that moves with the pull.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
