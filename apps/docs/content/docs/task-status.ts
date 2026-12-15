import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Reporting a job that runs in stages (a build, an import, an agent's plan) without taking over the page.",
    "A status that should stay out of the way when collapsed and show every step when opened.",
  ],
  whenNotToUse: [
    "One unnamed wait: use `Spinner` or `Loading`.",
    "A single working label with no steps: use `ThinkingLoader`.",
    "A transcript of what happened, kept on the page: use `AgentLog`.",
    "A setup checklist the user ticks off: use `ProgressTracker`.",
  ],
  accessibility: [
    "The pill is a button with `aria-expanded`, and it controls the step list.",
    "Escape closes the list and returns focus to the pill.",
    '`ThinkingLoader` inside announces each stage once as `role="status"`; a failed step is announced as an alert.',
    "Under reduced motion labels cross-fade, the indicator holds a still frame and the list appears without sliding.",
  ],
  usage: {
    imports: `import { TaskStatus } from "@/components/ui/task-status"`,
    code: `<TaskStatus
  position="bottom-right"
  steps={[
    { id: "build", label: "Compiling", state: "done" },
    { id: "apply", label: "Applying update", state: "active" },
  ]}
/>`,
  },
  examples: [
    {
      id: "failure",
      title: "Failure",
      description: "A failed step turns the pill into an alert that names what went wrong.",
    },
  ],
  api: [
    {
      name: "TaskStatus",
      extends: "div",
      props: [
        {
          name: "steps",
          type: "{ id: string; label: string; state: 'pending' | 'active' | 'done' | 'error'; detail?: string }[]",
          description:
            "The stages, in order. The pill names the running step, then the first one waiting, then the last. `detail` shows under the label when the list is open, and is the pill's text on an error.",
        },
        {
          name: "position",
          type: '"bottom-right" | "bottom-left" | "top-right" | "top-left" | "bottom-center" | "top-center"',
          description: "Float in a corner of the viewport. Leave it out to sit in the flow.",
        },
        {
          name: "doneLabel",
          type: "string",
          default: '"Done"',
          description: "The pill's label once every step is done.",
        },
        {
          name: "indicator",
          type: '"rays" | "wave" | "spin" | "stars" | "infinity" | LoadingIndicator',
          default: '"wave"',
          description: "The mark beside the label, as in `ThinkingLoader`: a built-in name or any loading-set component.",
        },
        {
          name: "open",
          type: "boolean",
          description: "Controlled open state of the step list.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Initial open state when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
        },
        {
          name: "hint",
          type: "string",
          description: 'The hover and focus hint on the pill. Default: the step it names, "Step 2 of 3", or the error text.',
        },
        {
          name: "onHoverChange",
          type: "(hovered: boolean) => void",
          description: "Called as the pointer or focus enters and leaves, e.g. to keep a self-hiding status on screen meanwhile.",
        },
        {
          name: "labels",
          type: "{ steps?: string; step?: (index: number, total: number) => string }",
          description: "Strings for translation. `steps` names the list; `step` builds the default hint.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
