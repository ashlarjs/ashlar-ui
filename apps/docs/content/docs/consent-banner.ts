import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Asking once whether the site may use analytics or other optional storage.",
  ],
  whenNotToUse: [
    "Legal text people must read in full: link to a page.",
    "Ordinary announcements: use Toast or an inline banner.",
  ],
  accessibility: [
    `The card is a labelled region ("Cookie consent").`,
    "Decline and Allow are equal-weight buttons; Decline comes first in the tab order.",
    "The card waits until the page has mounted, so it never flashes on the server.",
  ],
  usage: {
    imports: `import { ConsentBanner } from "@/components/ui/consent-banner"`,
    code: `<ConsentBanner storageKey="consent:v1" policyHref="/privacy" onAccept={loadAnalytics} />`,
  },
  composition: "ConsentBanner",
  examples: [
    {
      id: "remember",
      title: "Remember the Answer",
      description: "With `storageKey` the answer is kept in localStorage; `clearConsent` asks again.",
    },
    {
      id: "rich-text",
      title: "Rich Text",
      description: "Pass children for links or emphasis in the message.",
    },
  ],
  api: [
    {
      name: "ConsentBanner",
      extends: "div",
      props: [
        {
          name: "text",
          type: "string",
          description: "The message as plain text.",
        },
        {
          name: "children",
          type: "JSX.Element",
          description: "The message; overrides `text`.",
        },
        {
          name: "policyHref",
          type: "string",
        },
        {
          name: "storageKey",
          type: "string",
          description: "localStorage key that keeps the answer.",
        },
        {
          name: "open",
          type: "boolean",
          description: "Shows or hides the card yourself.",
        },
        {
          name: "onAccept",
          type: "() => void",
        },
        {
          name: "onDecline",
          type: "() => void",
        },
        {
          name: "onCustomize",
          type: "() => void",
          description: "Shows a Customize button.",
        },
        {
          name: "placement",
          type: `"stack" | "inline"`,
          default: `"stack"`,
        },
        {
          name: "order",
          type: "number",
          default: "10",
        },
      ],
    },
    {
      name: "readConsent / writeConsent / clearConsent",
      description: "Read, store or forget the answer for a key.",
      props: [
        {
          name: "storageKey",
          type: "string",
        },
      ],
    },
    {
      name: "useConsent",
      description: "The answer for a key as an accessor, kept current across components and tabs.",
      props: [
        {
          name: "storageKey",
          type: "() => string",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
