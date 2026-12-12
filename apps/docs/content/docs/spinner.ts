import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Work that is happening right now and takes a moment: a sync, a check, a connection",
    "Inside a button while its action runs, next to a label that says what is happening",
  ],
  whenNotToUse: [
    "Content still loading into a known layout: use the Skeleton",
    "Long work with measurable progress: use a progress bar",
  ],
  usage: {
    imports: `import { Spinner } from "@/components/ui/spinner"`,
    code: `<Spinner label="Loading trades" />`,
  },
  examples: [
    {
      id: "in-button",
      title: "In a Button",
      description:
        "Disable the button and change its label while the action runs.",
    },
  ],
  api: [
    {
      name: "Spinner",
      extends: "svg",
      props: [
        {
          name: "size",
          type: "number",
          default: "14",
          description: "Width and height in px.",
        },
        {
          name: "label",
          type: "string",
          description:
            "Announced as a status. Leave it out when text beside the spinner already says what is happening.",
        },
      ],
    },
  ],
  accessibility: [
    'With `label` it is a `role="status"` with that name; without it, it is hidden from screen readers',
    "Under reduced motion it keeps turning, three times slower, since it is the only sign that work goes on",
  ],
} satisfies ComponentDoc;
