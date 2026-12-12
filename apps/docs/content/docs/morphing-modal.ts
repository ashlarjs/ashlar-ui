import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A short flow with a few screens in one modal: share → invite, settings → section, step 1 → step 2.",
    "Drilling into detail and back without stacking dialogs.",
  ],
  whenNotToUse: [
    "One screen: use Dialog.",
    "Long multi-step forms with validation per step: use a page.",
  ],
  accessibility: [
    "The modal is a `dialog` with a focus trap, Esc and scroll lock.",
    "After navigating, focus moves to the first control in the new view (or the view itself).",
    `The back button is labelled "Back" and only renders when there is a view to go back to.`,
  ],
  usage: {
    imports: `import { MorphingModal, MorphingModalContent, MorphingModalLink, MorphingModalTitle, MorphingModalTrigger, MorphingModalView } from "@/components/ui/morphing-modal"`,
    code: `<MorphingModal>
  <MorphingModalTrigger as={Button}>Share</MorphingModalTrigger>
  <MorphingModalContent>
    <MorphingModalView name="main">
      <MorphingModalTitle>Share</MorphingModalTitle>
      <MorphingModalLink to="invite">Invite teammates</MorphingModalLink>
    </MorphingModalView>
    <MorphingModalView name="invite">…</MorphingModalView>
  </MorphingModalContent>
</MorphingModal>`,
  },
  composition: `MorphingModal
├── MorphingModalTrigger
└── MorphingModalContent
    └── MorphingModalView
        ├── MorphingModalHeader
        │   ├── MorphingModalBack
        │   ├── MorphingModalTitle
        │   └── MorphingModalDescription
        ├── MorphingModalLink
        └── MorphingModalFooter
            └── MorphingModalClose`,
  examples: [
    {
      id: "steps",
      title: "Steps",
    },
    {
      id: "view-change",
      title: "View Change",
    },
    {
      id: "no-close-button",
      title: "Without Close Button",
    },
  ],
  notes: [
    {
      title: "Motion",
      body: "The panel springs to the new view's height while the view slides 28px and un-blurs in from the direction of travel. With reduced motion the view only fades.",
    },
  ],
  api: [
    {
      name: "MorphingModal",
      description: "Root. Holds the view stack.",
      extends: "Dialog.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/dialog",
      props: [
        {
          name: "open",
          type: "boolean",
          description: "Controlled open state.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Initial state when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Called when it opens or closes.",
        },
        {
          name: "defaultView",
          type: "string",
          default: `"main"`,
        },
        {
          name: "onViewChange",
          type: "(view: string) => void",
        },
      ],
    },
    {
      name: "MorphingModalContent",
      description: "Portal, backdrop and a 24rem panel.",
      extends: "Dialog.Content",
      extendsHref: "https://kobalte.dev/docs/core/components/dialog",
      props: [
        {
          name: "showCloseButton",
          type: "boolean",
          default: "true",
        },
        {
          name: "closeLabel",
          type: "string",
          default: `"Close"`,
        },
      ],
    },
    {
      name: "MorphingModalView",
      description: "One screen. Only the active one renders.",
      extends: "div",
      props: [
        {
          name: "name",
          type: "string",
        },
      ],
    },
    {
      name: "MorphingModalLink",
      description: "A row that pushes another view.",
      extends: "button",
      props: [
        {
          name: "to",
          type: "string",
        },
      ],
    },
    {
      name: "MorphingModalBack",
      description: "Pops to the previous view.",
      extends: "button",
      props: [],
    },
    {
      name: "MorphingModalHeader",
      description: "Title block with the back button when there is somewhere to go back to.",
      extends: "div",
      props: [],
    },
    {
      name: "MorphingModalTitle",
      extends: "Dialog.Title",
      extendsHref: "https://kobalte.dev/docs/core/components/dialog",
      props: [],
    },
    {
      name: "MorphingModalDescription",
      extends: "Dialog.Description",
      extendsHref: "https://kobalte.dev/docs/core/components/dialog",
      props: [],
    },
    {
      name: "MorphingModalFooter",
      extends: "div",
      props: [],
    },
    {
      name: "MorphingModalTrigger",
      extends: "Dialog.Trigger",
      extendsHref: "https://kobalte.dev/docs/core/components/dialog",
      props: [],
    },
    {
      name: "MorphingModalClose",
      extends: "Dialog.CloseButton",
      extendsHref: "https://kobalte.dev/docs/core/components/dialog",
      props: [],
    },
    {
      name: "useMorphingModal",
      description: "`{ view, canGoBack, push, back, reset }` for your own navigation controls.",
      props: [],
    },
  ],
} satisfies ComponentDoc;
