import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Showing that an assistant or a long job is working, phase by phase.",
  ],
  whenNotToUse: [
    "A short wait with no phases: use `Spinner`.",
    "Known progress: use `Progress`.",
  ],
  accessibility: [
    '`role="status"` announces each phase once, not every letter change.',
    "Under reduced motion phases swap without the roll, the shimmer stops and every indicator holds a still frame.",
    "The running timer is hidden from screen readers; the done label says how long it took.",
  ],
  usage: {
    imports: `import { ThinkingLoader } from "@/components/ui/thinking-loader"`,
    code: `<ThinkingLoader done={finished()} />`,
  },
  examples: [
    {
      id: "indicators",
      title: "Indicators",
      description: "Five marks for the working state, each with the elapsed time.",
    },
  ],
  api: [
    {
      name: "ThinkingLoader",
      extends: "span",
      props: [
        {
          name: "phases",
          type: "string[]",
          description: "Labels to walk through, one after another.",
        },
        {
          name: "interval",
          type: "number",
          default: "2200",
          description: "Time per phase, in ms.",
        },
        {
          name: "phase",
          type: "number",
          description:
            "Show a specific phase instead of advancing on a timer, e.g. from your stream events.",
        },
        {
          name: "loop",
          type: "boolean",
          description: "Start over after the last phase instead of holding it.",
        },
        {
          name: "done",
          type: "boolean",
          description:
            "Finished: the spinner turns into a check and the label into `doneLabel`.",
        },
        {
          name: "doneLabel",
          type: "string | ((seconds: number) => string)",
          description:
            "The label once done: a string, or a function of the seconds since the loader started.",
        },
        {
          name: "size",
          type: '"sm" | "md"',
        },
        {
          name: "indicator",
          type: '"rays" | "wave" | "spin" | "stars" | "infinity" | LoadingIndicator',
          default: '"rays"',
          description:
            "The mark beside the label. Every one turns into the check when done. Pass any indicator from the loading set as the component itself, e.g. `indicator={Blocks}`.",
        },
        {
          name: "timer",
          type: "boolean",
          description: "Count the seconds after the label while it works.",
        },
        {
          name: "variant",
          type: '"pill" | "plain"',
          description:
            '"pill" is a raised capsule; "plain" is just the spinner and the label, e.g. inside a chat bubble.',
        },
      ],
    },
  ],
} satisfies ComponentDoc;
