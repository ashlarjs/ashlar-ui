import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Let readers of versioned docs jump to the same page in another release, from the top of the sidebar or the header.",
  ],
  whenNotToUse: [
    "Switching languages: use LocaleSwitcher.",
    "Picking a value inside a form: use a select.",
  ],
  accessibility: [
    "The trigger is named \"Version <label>\" from the locale.",
    "Each version is a link in a Kobalte dropdown: arrows move, Enter follows, Escape returns focus to the trigger.",
    "The current version has `aria-current=\"page\"` and a check, never colour alone.",
  ],
  usage: {
    imports: `import { VersionSwitcher } from "@/components/ui/version-switcher"`,
    code: `<VersionSwitcher
  value="v2"
  versions={[
    { value: "v2", label: "v2", href: "/docs", tag: "latest" },
    { value: "v1", label: "v1", href: "/v1/docs", tag: "archived" },
  ]}
/>`,
  },
  examples: [
    {
      id: "tags",
      title: "Tags",
      description: "Use a custom tag for states the presets don't cover, such as long-term support.",
    },
    {
      id: "compact",
      title: "In a Header",
    },
  ],
  notes: [
    {
      title: "Sizes",
      body: "The default fills its container at the control height, for the top of a sidebar. `size=\"compact\"` takes its content's width at the small height, for a header.",
    },
    {
      title: "Links",
      body: "Each version is an `<a>`, so it works with any router and opens in a new tab with a modified click. Point `href` at the same page in that version when it exists. The current one has `aria-current=\"page\"` and a check.",
    },
    {
      title: "Tags",
      body: "`latest`, `beta` and `archived` are labelled from the locale; any other string shows as written. `VersionTagBadge` renders the same tag elsewhere, such as above an archived page.",
    },
  ],
  api: [
    {
      name: "VersionSwitcher",
      extends: "DropdownMenu.Trigger",
      props: [
        {
          name: "versions",
          type: "VersionOption[]",
          required: true,
          description: "`{ value, label, href, tag? }` per version.",
        },
        {
          name: "value",
          type: "string",
          required: true,
          description: "Value of the version being read.",
        },
        {
          name: "size",
          type: `"default" | "compact"`,
          default: `"default"`,
          description: "`compact` drops the full width and uses the small height, for headers.",
        },
        {
          name: "onSelect",
          type: "(version: VersionOption, event: MouseEvent) => void",
          description: "Called before the link is followed. Call `event.preventDefault()` to route on the client.",
        },
      ],
    },
    {
      name: "VersionTagBadge",
      description: "The tag on its own.",
      props: [
        {
          name: "tag",
          type: `"latest" | "beta" | "archived" | string`,
          required: true,
          description: "Preset or custom tag.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
