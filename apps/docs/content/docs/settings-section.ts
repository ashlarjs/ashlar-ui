import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Settings pages: labelled rows of switches, selects and links grouped in cards.",
  ],
  whenNotToUse: [
    "Forms that submit together: use `Field` and a form.",
    "Navigation between top-level app areas: use your app's sidebar.",
  ],
  accessibility: [
    'Rows rendered `as="label"` toggle their control from anywhere on the row.',
    'The nav marks the current page with `aria-current="page"`.',
  ],
  usage: {
    imports: `import { SettingsGroup, SettingsRow, SettingsRowText, SettingsRowTitle, SettingsSection } from "@/components/ui/settings-section"`,
    code: `<SettingsSection>
  <SettingsGroup>
    <SettingsRow>
      <SettingsRowText><SettingsRowTitle>Weekly digest</SettingsRowTitle></SettingsRowText>
      <Switch aria-label="Weekly digest" />
    </SettingsRow>
  </SettingsGroup>
</SettingsSection>`,
  },
  examples: [{ id: "nav", title: "Settings navigation" }],
  api: [
    {
      name: "SettingsSection",
      props: [],
    },
    {
      name: "SettingsSectionHeader",
      props: [],
    },
    {
      name: "SettingsSectionTitle",
      props: [],
    },
    {
      name: "SettingsSectionDescription",
      props: [],
    },
    {
      name: "SettingsGroup",
      props: [],
    },
    {
      name: "SettingsRow",
      extends: "element",
      props: [
        {
          name: "as",
          type: "ValidComponent",
          description:
            'Render as another element, e.g. `"label"` so the whole row toggles its control, or a router link.',
        },
        {
          name: "href",
          type: "string",
        },
        {
          name: "target",
          type: "string",
        },
        {
          name: "rel",
          type: "string",
        },
        {
          name: "interactive",
          type: "boolean",
          description:
            "The whole row is one control (opens a page, a link, a dialog): hover and press fill, focus ring, a trailing chevron. Renders a `<button>` unless `as` gives another element.",
        },
        {
          name: "detail",
          type: "JSX.Element",
          description:
            'Muted text before the chevron, such as the current value ("English", "3 connected").',
        },
        {
          name: "chevron",
          type: "boolean",
          default: "true",
          description: "Trailing chevron on an interactive row.",
        },
        {
          name: "size",
          type: '"default" | "sm"',
          description:
            "Row height: `default` for settings with a description, `sm` for dense one-line rows.",
        },
      ],
    },
    {
      name: "SettingsRowLink",
      props: [
        {
          name: "external",
          type: "boolean",
          description:
            "Shows an external-link icon instead of the chevron, for pages that leave the app.",
        },
        {
          name: "download",
          type: "string | boolean",
        },
      ],
    },
    {
      name: "SettingsRowText",
      props: [],
    },
    {
      name: "SettingsRowTitle",
      props: [],
    },
    {
      name: "SettingsRowDescription",
      props: [],
    },
    {
      name: "SettingsRowControl",
      props: [],
    },
    {
      name: "SettingsGroupFooter",
      props: [],
    },
    {
      name: "SettingsFooterNote",
      props: [],
    },
    {
      name: "SettingsNav",
      props: [],
    },
    {
      name: "SettingsNavItem",
      extends: "a",
      props: [
        {
          name: "as",
          type: "ValidComponent",
          description: "Render as another element, e.g. your router's link.",
        },
        {
          name: "isActive",
          type: "boolean",
        },
        {
          name: "icon",
          type: "JSX.Element",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
