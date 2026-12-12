import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Offer the same page in the site's other languages, from the header.",
  ],
  whenNotToUse: [
    "Changing the strings inside components: use LocaleProvider.",
    "More than a dozen languages: use a full page or a searchable list.",
  ],
  accessibility: [
    "The trigger is named \"Language: <label>\" from the locale, so the globe-only size still reads.",
    "Each option carries `lang` and `hreflang`, so screen readers pronounce its name in its own language.",
    "Kobalte dropdown keyboard: arrows move, Enter follows, Escape returns focus to the trigger.",
  ],
  usage: {
    imports: `import { LocaleSwitcher } from "@/components/ui/locale-switcher"`,
    code: `<LocaleSwitcher
  value="en"
  locales={[
    { code: "en", label: "English", href: "/docs" },
    { code: "ja", label: "日本語", href: "/ja/docs" },
  ]}
/>`,
  },
  examples: [
    {
      id: "icon",
      title: "Icon Only",
      description: "Use in phone headers where the label doesn't fit.",
    },
    {
      id: "responsive",
      title: "Responsive",
      description: "Use in a header shared by phones and wide screens: the globe alone below `sm`, with the label from `sm`.",
    },
    {
      id: "client-routing",
      title: "Client Routing",
      description: "Use when your router should switch pages without a reload.",
    },
  ],
  notes: [
    {
      title: "Links",
      body: "Each option is an `<a>` with `href`, `hreflang` and `lang`, so it opens in a new tab with a modified click and needs no handler. The current one has `aria-current=\"page\"` and a check.",
    },
    {
      title: "Labels",
      body: "Write each label in its own language (`Deutsch`, not `German`), so readers find theirs whatever page they are on. Set `dir: \"rtl\"` on right-to-left labels. The trigger's accessible name and the menu heading come from the locale.",
    },
    {
      title: "Right to left",
      body: "The popup aligns to the trigger's end edge in the reading direction, so it stays on screen in a mirrored header.",
    },
  ],
  api: [
    {
      name: "LocaleSwitcher",
      extends: "DropdownMenu.Trigger",
      props: [
        {
          name: "locales",
          type: "LocaleOption[]",
          required: true,
          description: "`{ code, label, href, lang?, dir? }` per language.",
        },
        {
          name: "value",
          type: "string",
          required: true,
          description: "Code of the current language.",
        },
        {
          name: "size",
          type: `"default" | "icon" | "responsive"`,
          default: `"default"`,
          description: "`icon` shows only the globe; `responsive` shows the globe alone below `sm` and adds the label from `sm`.",
        },
        {
          name: "align",
          type: `"start" | "center" | "end"`,
          default: `"end"`,
          description: "Popup alignment to the trigger.",
        },
        {
          name: "onSelect",
          type: "(locale: LocaleOption, event: MouseEvent) => void",
          description: "Called before the link is followed. Call `event.preventDefault()` to route on the client.",
        },
      ],
      dataAttributes: [
        {
          name: "data-size",
          description: "The size prop, on the trigger and the no-script row.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
