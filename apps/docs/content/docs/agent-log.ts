import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Showing what an agent did, step by step, as it streams: tools called, sources read, files changed.",
    "A replay of a finished run, revealed at a readable pace.",
  ],
  whenNotToUse: [
    "Only a working state with no record of steps: use `ThinkingLoader`.",
    "Known, fixed stages with a position: use `ProgressTracker`.",
    "A dated history of events: use `Timeline`.",
  ],
  accessibility: [
    '`role="log"` with `aria-live="polite"`: steps are announced as they are appended, without interrupting. Virtualized, the list itself is quiet (rows mount as they scroll into view) and a hidden line announces each new step instead.',
    "Give it an `aria-label` that says whose steps these are.",
    "The guide is decorative and hidden from screen readers; errors carry text, not just colour.",
    "Steps on the first render appear at once; only later ones animate, and a row scrolled back into view doesn't. Under reduced motion nothing moves.",
  ],
  usage: {
    imports: `import { AgentLog } from "@/components/ui/agent-log"`,
    code: `<AgentLog aria-label="Agent steps" steps={steps()} running={!done()} />`,
  },
  examples: [
    {
      id: "nested",
      title: "Nested and statuses",
      description: "Sub-steps branch off their parent; a running step shimmers and a failed one says why.",
    },
    {
      id: "long-run",
      title: "Long run",
      description: "Six hundred steps and more streaming in. Inside a scrolling panel, past 100 steps only the rows in view render.",
    },
  ],
  api: [
    {
      name: "AgentLog",
      extends: "div",
      props: [
        {
          name: "steps",
          type: "AgentLogStep[]",
          description: "Append new steps and keep the earlier objects, so only the new row animates.",
        },
        { name: "running", type: "boolean", description: "Show the working line at the bottom." },
        { name: "workingLabel", type: "string", default: '"Working"' },
        { name: "pace", type: "number", description: "Reveal the steps one at a time, this many ms apart." },
        { name: "onComplete", type: "() => void", description: "Called once a paced reveal has shown every step." },
        {
          name: "virtualized",
          type: "boolean",
          default: "steps > 100",
          description: "Render only the top-level rows in view of the scrolling container. With none, it windows against the page scroll.",
        },
      ],
    },
    {
      name: "AgentLogStep",
      props: [
        { name: "label", type: "string" },
        { name: "detail", type: "JSX.Element", description: "A second line: a source, a file, a short result." },
        { name: "status", type: '"done" | "running" | "error"', default: '"done"' },
        { name: "icon", type: "JSX.Element", description: "Replaces the status mark before the label." },
        { name: "steps", type: "AgentLogStep[]", description: "Sub-steps, drawn as a branch of this row." },
      ],
    },
  ],
} satisfies ComponentDoc;
