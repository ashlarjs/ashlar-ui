import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Code samples in docs and settings, with copy, line numbers and highlights.",
  ],
  whenNotToUse: [
    "A one-line shell command: use `CommandCopy`.",
    "Code inside a sentence: use `code`.",
  ],
  accessibility: [
    "The code is a focusable `pre` so keys can scroll it.",
    'The copy button is labelled and announces "Copied"; tabs follow the tabs pattern.',
  ],
  usage: {
    imports: `import { CodeBlock, CodeGroup } from "@/components/ui/code-block"`,
    code: `<CodeBlock title="counter.tsx" language="tsx" code={code} lineNumbers />`,
  },
  examples: [{ id: "group", title: "Code group" }],
  api: [
    {
      name: "CodeCopyButton",
      props: [
        {
          name: "value",
          type: "string | (() => string)",
          required: true,
        },
        {
          name: "label",
          type: "string",
          default: '"Copy code"',
          description: "Accessible name.",
        },
        {
          name: "onCopy",
          type: "(text: string) => void",
        },
      ],
    },
    {
      name: "CodeBlock",
      extends: "element",
      props: [
        {
          name: "code",
          type: "string",
          description:
            "The code. Highlighted with shiki in the browser for `language`; copied exactly as given.",
        },
        {
          name: "showHeader",
          type: "boolean",
          default: "true",
          description: "Set to false to keep highlighting without a title bar.",
        },
        {
          name: "language",
          type: "string",
          description:
            "Language for highlighting (`tsx`, `bash`, `json` …), also named in the title bar.",
        },
        {
          name: "title",
          type: "JSX.Element",
          description:
            "Title bar text, usually a file name. Also the tab label inside a CodeGroup.",
        },
        {
          name: "icon",
          type: "JSX.Element | false",
          description:
            "Title bar icon; `false` hides it. Default: a file icon when `title` looks like a file name.",
        },
        {
          name: "html",
          type: "string",
          description:
            "Pre-highlighted markup (a whole `<pre>`) from build time. Rendered as is: pass trusted output only.",
        },
        {
          name: "lineNumbers",
          type: "boolean",
          description: "Number the lines.",
        },
        {
          name: "highlightLines",
          type: "number[]",
          description: "Lines to mark, counted from 1.",
        },
        {
          name: "wrap",
          type: "boolean",
          description: "Wrap long lines instead of scrolling horizontally.",
        },
        {
          name: "copyable",
          type: "boolean",
          default: "true",
          description: "Show the copy button.",
        },
        {
          name: "onCopy",
          type: "(code: string) => void",
          description:
            "Called after the code was copied, e.g. to show a toast.",
        },
        {
          name: "maxHeight",
          type: "number | string",
          description:
            "Max height of the code area before it scrolls (px or any CSS length).",
        },
      ],
    },
    {
      name: "CodeGroup",
      extends: "div",
      props: [
        {
          name: "value",
          type: "string",
        },
        {
          name: "defaultValue",
          type: "string",
        },
        {
          name: "onValueChange",
          type: "(value: string) => void",
        },
        {
          name: "storageKey",
          type: "string",
          description:
            "Remember the picked tab in localStorage under this key and keep groups with the same key in sync.",
        },
        {
          name: "copyable",
          type: "boolean",
          default: "true",
          description: "Show the copy button.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
