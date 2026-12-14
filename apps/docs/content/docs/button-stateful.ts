import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "An action whose result people wait for: save, send, deploy.",
  ],
  whenNotToUse: [
    "Long-running work with progress: show a Progress or a toast instead.",
  ],
  accessibility: [
    "While loading the button keeps focus and sets `aria-busy`; clicks are ignored.",
    "Errors from `action` show on the button and are passed to `onError`; announce anything longer elsewhere, for example in a toast.",
    "Each new label is announced through a polite live region.",
  ],
  usage: {
    imports: "import { StatefulButton } from \"@/components/ui/button-stateful\"",
    code: "<StatefulButton action={save}>Save</StatefulButton>",
  },
  examples: [
    {
      id: "optimistic",
      title: "Optimistic Update",
      description:
        "Use when the action changes what is on screen before the server answers; turn on Fail next and the title rolls back on its own.",
    },
  ],
  notes: [
    {
      title: "How it runs",
      body: "With `action`, the button runs the work inside a Solid 2 `action`. Loading is an optimistic value written at its start, so it returns to idle by itself when the work settles. Pass a Solid `action` of your own and its optimistic writes join the same transaction: when the work throws or rejects they roll back, and the button shows the error face.",
    },
    {
      title: "Manual state",
      body: "Without a promise to wait on, set `state` yourself; it overrides `action`.",
    },
  ],
  api: [
    {
      name: "StatefulButton",
      extends: "Button",
      props: [
        {
          name: "action",
          type: "(event: MouseEvent) => unknown",
          description: "Work to run on click. Loading until it settles, then success, or error if it throws or rejects.",
        },
        {
          name: "onError",
          type: "(error: unknown) => void",
          description: "Called with what `action` threw or rejected with.",
        },
        {
          name: "resetAfter",
          type: "number",
          default: "1600",
          description: "Milliseconds the success or error face stays before idle.",
        },
        {
          name: "state",
          type: "\"idle\" | \"loading\" | \"success\" | \"error\"",
          description: "Sets the face by hand; overrides `action`.",
        },
        {
          name: "loadingText / successText / errorText",
          type: "JSX.Element",
        },
        {
          name: "icon",
          type: "JSX.Element",
          description: "Trailing icon shown only while idle.",
        },
        {
          name: "tint",
          type: "boolean",
          default: "true",
          description: "Success and error fill the default variant green or red.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
