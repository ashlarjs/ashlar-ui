import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A confirmation before something that can't be undone: delete a workspace, revoke a key.",
    "An interruption that needs an answer before anything else can happen.",
  ],
  whenNotToUse: [
    "Something people can undo: do it and offer Undo in a Toast.",
    "A task or form: use Dialog.",
    "A short status: use Toast.",
  ],
  accessibility: [
    `The popup has \`role="alertdialog"\`, named by its title and described by its description.`,
    "Focus is trapped inside and starts on Cancel, so Enter never confirms by accident.",
    "Esc cancels; a press on the backdrop does nothing. Focus returns to the trigger.",
  ],
  usage: {
    imports: `import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"`,
    code: `<AlertDialog>
  <AlertDialogTrigger as={Button} variant="secondary">Delete</AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Delete project?</AlertDialogTitle>
      <AlertDialogDescription>This can’t be undone.</AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>`,
  },
  composition: `AlertDialog
├── AlertDialogTrigger
└── AlertDialogContent
    ├── AlertDialogHeader
    │   ├── AlertDialogMedia
    │   ├── AlertDialogTitle
    │   └── AlertDialogDescription
    └── AlertDialogFooter
        ├── AlertDialogCancel
        └── AlertDialogAction`,
  examples: [
    {
      id: "small",
      title: "Small",
      description: "Centred text and two equal buttons, for short questions.",
    },
  ],
  api: [
    {
      name: "AlertDialog",
      description: "Re-export of the primitive root.",
      extends: "AlertDialog.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/alert-dialog",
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
      ],
    },
    {
      name: "AlertDialogTrigger",
      description: "Re-export. Pass `as={Button}`.",
      extends: "AlertDialog.Trigger",
      extendsHref: "https://kobalte.dev/docs/core/components/alert-dialog",
      props: [],
    },
    {
      name: "AlertDialogContent",
      description: "Portal, backdrop and centred popup.",
      extends: "AlertDialog.Content",
      extendsHref: "https://kobalte.dev/docs/core/components/alert-dialog",
      props: [
        {
          name: "size",
          type: `"default" | "sm"`,
          default: `"default"`,
          description: "`sm` is 20rem wide with centred text and side-by-side buttons.",
        },
      ],
    },
    {
      name: "AlertDialogHeader",
      extends: "div",
      props: [],
    },
    {
      name: "AlertDialogMedia",
      description: "An icon above the title.",
      extends: "div",
      props: [],
    },
    {
      name: "AlertDialogFooter",
      extends: "div",
      props: [],
    },
    {
      name: "AlertDialogTitle",
      extends: "AlertDialog.Title",
      extendsHref: "https://kobalte.dev/docs/core/components/alert-dialog",
      props: [],
    },
    {
      name: "AlertDialogDescription",
      extends: "AlertDialog.Description",
      extendsHref: "https://kobalte.dev/docs/core/components/alert-dialog",
      props: [],
    },
    {
      name: "AlertDialogAction",
      description: "A Button that confirms and closes.",
      extends: "Button",
      props: [
        {
          name: "variant",
          type: "ButtonVariant",
          default: `"default"`,
        },
      ],
    },
    {
      name: "AlertDialogCancel",
      description: "A secondary Button that closes. Takes initial focus.",
      extends: "Button",
      props: [],
    },
  ],
} satisfies ComponentDoc;
