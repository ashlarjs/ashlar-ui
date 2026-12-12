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
    "Each new label is announced through a polite live region.",
  ],
  usage: {
    imports: "import { StatefulButton } from \"@/components/ui/button-stateful\"",
    code: "<StatefulButton state={state()} onClick={save}>Save</StatefulButton>",
  },
  examples: [],
  api: [
    {
      name: "StatefulButton",
      extends: "Button",
      props: [
        {
          name: "state",
          type: "\"idle\" | \"loading\" | \"success\" | \"error\"",
          default: "\"idle\"",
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
