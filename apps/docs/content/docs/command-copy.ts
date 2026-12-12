import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["An install command or a prompt readers copy and paste."],
  whenNotToUse: ["Multi-line code: use `CodeBlock`."],
  accessibility: [
    "The copy button is labelled and announces when it copies.",
    "Package manager tabs follow the tabs pattern and stay in sync across the page.",
  ],
  usage: {
    imports: `import { CommandCopy, CommandGroup, PromptCopy } from "@/components/ui/command-copy"`,
    code: `<CommandCopy command="pnpm add lenis" />`,
  },
  examples: [{ id: "prompt", title: "Prompt" }],
  api: [
    {
      name: "CommandCopy",
      extends: "div",
      props: [
        {
          name: "variant",
          type: '"default" | "floating" | "frame" | "plain"',
          default: '"default"',
        },
        {
          name: "command",
          type: "string",
          description: "The command, exactly as it is copied.",
          required: true,
        },
        {
          name: "prompt",
          type: "JSX.Element | null",
          default: '"$"',
          description: "Glyph before the command; `null` hides it.",
        },
        {
          name: "label",
          type: "string",
          default: '"Copy command"',
          description: "Accessible name of the copy button.",
        },
        {
          name: "onCopy",
          type: "(command: string) => void",
          description: "Called after the command reaches the clipboard.",
        },
      ],
    },
    {
      name: "CommandGroup",
      extends: "div",
      props: [
        {
          name: "items",
          type: "readonly CommandGroupItem[]",
          description: "One entry per variant of the command, in tab order.",
          required: true,
        },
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
            "Remember the picked tab in localStorage under this key and keep groups with the same key in sync. Add `commandGroupScript(key)` as an inline script in the page `<head>` so the remembered tab shows before hydration instead of flipping to it.",
        },
        {
          name: "prompt",
          type: "JSX.Element | null",
          description: "Glyph before the command; `null` hides it.",
        },
        {
          name: "label",
          type: "string",
          default: '"Package manager"',
          description: "Accessible name of the tab list.",
        },
      ],
    },
    {
      name: "PromptCopy",
      extends: "div",
      props: [
        {
          name: "text",
          type: "string",
          description:
            "The prompt, exactly as it is copied. Line breaks are kept.",
          required: true,
        },
        {
          name: "title",
          type: "JSX.Element",
          description:
            'Shown on the title bar, such as "Prompt" or what the prompt does.',
        },
        {
          name: "label",
          type: "string",
          default: '"Copy prompt"',
          description: "Accessible name of the copy button.",
        },
        {
          name: "onCopy",
          type: "(text: string) => void",
          description: "Called after the text reaches the clipboard.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
