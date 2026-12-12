import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A message about the page or a form that stays until it is resolved or dismissed.",
  ],
  whenNotToUse: [
    "A passing confirmation: use a toast.",
    "A site-wide announcement: use `Banner`.",
    "A blocking question: use `AlertDialog`.",
  ],
  accessibility: [
    '`role="alert"` for warning and destructive, `role="status"` otherwise, so urgent messages interrupt and others wait.',
    "The dismiss button is labelled and returns focus to the page.",
  ],
  usage: {
    imports: `import { Alert, AlertContent, AlertDescription, AlertIcon, AlertTitle } from "@/components/ui/alert"`,
    code: `<Alert variant="warning">
  <AlertIcon />
  <AlertContent>
    <AlertTitle>Card expires soon</AlertTitle>
    <AlertDescription>Update it before Nov 1.</AlertDescription>
  </AlertContent>
</Alert>`,
  },
  examples: [
    { id: "variants", title: "Variants" },
    { id: "sizes", title: "Small", description: "`size=\"sm\"` fits inside cards and forms." },
    { id: "timed", title: "Timed dismissal", description: "Close it from your own code, for example after a few seconds." },
    { id: "avatar", title: "With an avatar", description: "Swap the icon for an avatar when a person caused the event." },
  ],
  api: [
    {
      name: "Alert",
      extends: "div",
      props: [
        {
          name: "variant",
          type: '"default" | "info" | "success" | "warning" | "destructive"',
        },
        {
          name: "size",
          type: '"sm" | "default"',
          description:
            "`sm` tightens the padding, for alerts inside cards and forms.",
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Controlled visibility. Hiding animates the alert out (height collapses, surface fades).",
        },
        {
          name: "defaultOpen",
          type: "boolean",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
        },
        {
          name: "role",
          type: '"alert" | "status"',
          description:
            'Defaults to "alert" for warning and destructive, "status" otherwise.',
        },
        {
          name: "contentClass",
          type: "string",
          description:
            "Classes for the inner surface row (the outer element only animates height).",
        },
      ],
    },
    {
      name: "AlertIcon",
      props: [],
    },
    {
      name: "AlertContent",
      props: [],
    },
    {
      name: "AlertTitle",
      props: [],
    },
    {
      name: "AlertDescription",
      props: [],
    },
    {
      name: "AlertAction",
      props: [],
    },
    {
      name: "AlertClose",
      props: [],
    },
  ],
} satisfies ComponentDoc;
