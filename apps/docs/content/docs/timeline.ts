import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "An activity log, a deploy history or a changelog in time order.",
  ],
  whenNotToUse: [
    "Steps the user still has to do: use `ProgressTracker`.",
    "Scheduled ranges: use `GanttChart`.",
  ],
  accessibility: [
    "An ordered list in time order.",
    "Tones are also given as text, so colour is never the only signal.",
  ],
  usage: {
    imports: `import { Timeline, TimelineDescription, TimelineItem, TimelineTitle } from "@/components/ui/timeline"`,
    code: `<Timeline>
  <TimelineItem time="09:12" tone="success">
    <TimelineTitle>Deploy finished</TimelineTitle>
  </TimelineItem>
</Timeline>`,
  },
  examples: [],
  api: [
    {
      name: "Timeline",
      extends: "ol",
      props: [
        {
          name: "actions",
          type: "JSX.Element",
          description:
            "Header controls above the entries, aligned to the end, such as a Subscribe or feed link.",
        },
      ],
    },
    {
      name: "TimelineItem",
      extends: "li",
      props: [
        {
          name: "time",
          type: "JSX.Element",
          description:
            'Text in the time column ("09:00", "Mon"). Leave it out on every item to drop the column.',
        },
        {
          name: "timeDetail",
          type: "JSX.Element",
          description: "A quieter second line under the time, such as a date.",
        },
        {
          name: "tone",
          type: '"default" | "primary" | "success" | "warning" | "destructive"',
          description: "Dot colour; `primary` marks the current or next entry.",
        },
        {
          name: "action",
          type: "JSX.Element",
          description:
            "Trailing control (a menu, a delete button), aligned with the first line.",
        },
      ],
    },
    {
      name: "TimelineTitle",
      extends: "div",
      props: [
        {
          name: "as",
          type: "ValidComponent",
          description:
            'Render as another element, e.g. `"h2"` when entries are sections of the page.',
        },
        {
          name: "anchor",
          type: "boolean | string",
          description:
            "Gives the title an id and a link to it that shows on hover and focus. `true` derives the id from the title's text; a string is the id. An `id` prop wins over both.",
        },
      ],
    },
    {
      name: "TimelineDescription",
      props: [],
    },
  ],
} satisfies ComponentDoc;
