import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "What moved since the last visit, in words, at the top of a dashboard.",
  ],
  whenNotToUse: [
    "One metric with its trend: use `StatCard`.",
    "An event log: use `Timeline`.",
  ],
  accessibility: [
    "A list; the arrow and its colour are decoration, the change text says the direction.",
  ],
  usage: {
    imports: `import { ChangeSummary } from "@/components/ui/change-summary"`,
    code: `<ChangeSummary period="This week" changes={[{ label: "Visitors", change: "Up 6.1%", tone: "good" }]} />`,
  },
  examples: [],
  api: [
    {
      name: "ChangeSummary",
      extends: "element",
      props: [
        {
          name: "title",
          type: "string",
          default: '"What\'s changed"',
        },
        {
          name: "period",
          type: "string",
          description:
            'Small text on the right of the heading, e.g. "This week".',
        },
        {
          name: "icon",
          type: "JSX.Element",
        },
        {
          name: "changes",
          type: "MetricChange[]",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
