import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Any password or secret people type and may want to check before submitting.",
  ],
  whenNotToUse: [
    "Read-only keys and tokens: use an InputGroup with a copy button.",
    "One-time codes: use InputOTP.",
  ],
  accessibility: [
    "Built on Kobalte's PasswordInput. The reveal button is a toggle named “Show password”; `aria-pressed` says whether the password is shown, and `aria-controls` points at the field.",
    "Revealing changes the input type only; focus stays in the field.",
  ],
  usage: {
    imports: "import { PasswordInput } from \"@/components/ui/password-input\"",
    code: "<PasswordInput autocomplete=\"current-password\" />",
  },
  examples: [
    {
      id: "sizes",
      title: "Sizes",
    },
  ],
  api: [
    {
      name: "PasswordInput",
      extends: "Input",
      props: [
        {
          name: "revealed / defaultRevealed",
          type: "boolean",
          description: "Shows the password as text.",
        },
        {
          name: "onRevealedChange",
          type: "(revealed: boolean) => void",
        },
        {
          name: "labels",
          type: "{ show?: string; hide?: string }",
          description: "`show` names the reveal button in both states (`hide` is kept for compatibility).",
        },
        {
          name: "size",
          type: "\"xs\" | \"sm\" | \"default\" | \"lg\"",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
