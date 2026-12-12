import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Show who is signed in at the foot of an app sidebar or in a top bar, with the account actions behind it.",
  ],
  whenNotToUse: [
    "Switching between teams or workspaces: use WorkspaceSwitcher.",
    "A public site's sign-in link: use a Button.",
  ],
  accessibility: [
    "The trigger is a button named \"Account menu for <name>\" from the locale, so the avatar alone still has a name.",
    "The menu is a Kobalte dropdown: arrows move between items, Escape closes and returns focus to the trigger.",
    "The setup bar is a `progressbar` with its value; the next step is a menu item, so it is reachable by keyboard.",
  ],
  usage: {
    imports: `import { UserMenu } from "@/components/ui/user-menu"`,
    code: `<UserMenu name="Dana Chen" email="dana@acme.dev">
  <NavMenuItem>Profile</NavMenuItem>
  <NavMenuSeparator />
  <NavMenuItem variant="destructive">Sign out</NavMenuItem>
</UserMenu>`,
  },
  examples: [
    {
      id: "compact",
      title: "Compact",
    },
    {
      id: "setup",
      title: "Setup progress",
      description: "`setup` adds a progress bar and the next step under the actions.",
    },
  ],
  notes: [
    {
      title: "In a sidebar",
      body: "Put it at the foot of the sidebar; `collapsed` shows only the avatar in the icon rail. The menu opens upward by default (`side=\"top\"`).",
    },
  ],
  api: [
    {
      name: "UserMenu",
      extends: "DropdownMenu.Trigger",
      props: [
        {
          name: "name",
          type: "string",
          required: true,
          description: "Shown and used for initials.",
        },
        {
          name: "email",
          type: "string",
          description: "Second line and the menu's first label.",
        },
        {
          name: "image",
          type: "string",
          description: "Avatar photo URL.",
        },
        {
          name: "collapsed",
          type: "boolean",
          default: "false",
          description: "Avatar only.",
        },
        {
          name: "variant",
          type: `"row" | "compact"`,
          default: `"row"`,
          description: "Full row or avatar button.",
        },
        {
          name: "side / align",
          type: `"top" | "bottom" | "left" | "right"` + ` / "start" | "center" | "end"`,
          default: `"top" / "start"`,
          description: "Menu position.",
        },
        {
          name: "setup",
          type: "{ done: number; total: number; next?: string; onContinue?: () => void }",
          description: "Profile setup progress at the foot of the menu, with the next step as an item.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
