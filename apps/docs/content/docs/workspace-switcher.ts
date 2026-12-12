import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Switch the team, organisation or project an app is showing, from the top of its sidebar.",
  ],
  whenNotToUse: [
    "Account actions (profile, sign out): use UserMenu.",
    "Switching docs versions or languages: use VersionSwitcher or LocaleSwitcher.",
  ],
  accessibility: [
    "The trigger is named \"Workspace: <name>. Switch workspace\" from the locale, so the collapsed mark still reads.",
    "Kobalte dropdown keyboard: arrows move, typing a name jumps to it, Escape returns focus to the trigger.",
    "The current workspace has a check; the others show their ⌘ number as a hint only (bind the keys yourself).",
  ],
  usage: {
    imports: `import { WorkspaceSwitcher } from "@/components/ui/workspace-switcher"`,
    code: `<WorkspaceSwitcher
  workspaces={[{ id: "acme", name: "Acme", plan: "Pro" }]}
  value={workspace}
  onValueChange={setWorkspace}
  onCreate={() => setCreating(true)}
/>`,
  },
  examples: [
    {
      id: "collapsed",
      title: "Collapsed",
      description: "`collapsed` keeps only the mark for an icon rail.",
    },
  ],
  notes: [
    {
      title: "In a sidebar",
      body: "Put it at the top of the sidebar and pass `collapsed` while the sidebar is an icon rail, so it shrinks to the mark.",
    },
  ],
  api: [
    {
      name: "WorkspaceSwitcher",
      extends: "DropdownMenu.Trigger",
      props: [
        {
          name: "workspaces",
          type: "{ id: string; name: string; plan?: string; logo?: JSX.Element }[]",
          required: true,
          description: "Choices; `logo` defaults to the first letter on a primary tile.",
        },
        {
          name: "value",
          type: "string",
          required: true,
          description: "Current workspace id.",
        },
        {
          name: "onValueChange",
          type: "(id: string) => void",
          required: true,
          description: "Called on pick.",
        },
        {
          name: "onCreate",
          type: "() => void",
          description: `Adds a "Create workspace" item.`,
        },
        {
          name: "collapsed",
          type: "boolean",
          default: "false",
          description: "Mark only.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
