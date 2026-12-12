import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Showing built-in component labels (aria-labels, \"Page 2 of 9\", \"Show hidden breadcrumbs\") in the reader's language.",
    "Renaming one built-in string for your product without forking a component.",
  ],
  whenNotToUse: [
    "Translating your own content: page text, table headers and option names are yours to supply.",
    "Formatting dates and numbers: use `Intl` with the same tag.",
  ],
  accessibility: [
    "Most of these strings are accessible names and live announcements, so translating them matters for screen-reader users even when nothing visible changes.",
    "Set `lang` on the page or the region as well; the provider does not change it.",
  ],
  usage: {
    imports: `import { LocaleProvider } from "@/components/ui/locale-provider"`,
    code: `<LocaleProvider locale="zh-CN">
  <App />
</LocaleProvider>`,
  },
  examples: [
    {
      id: "japanese",
      title: "Japanese",
      description: "A regional tag falls back to its language.",
    },
    {
      id: "overrides",
      title: "Overrides",
      description: "Replace single keys over the current set.",
    },
  ],
  notes: [
    {
      title: "Locales",
      body: "Built in are `en` (the default without a provider), `zh-CN` and `ja`; a tag matches by language too, so `zh-Hans` and `zh-TW` get `zh-CN` and `ja-JP` gets `ja`. Any other tag keeps the parent's strings, which you can replace with `labels`. Every set is typed as `LocaleLabels`, so a set missing a key fails type checking.",
    },
    {
      title: "Merging",
      body: "`labels` is merged over the locale's set key by key, and nested providers merge over their parent. A component prop such as `label` still wins over the provider.",
    },
    {
      title: "Changing language",
      body: "Change `locale` on the existing provider: components read labels reactively, so they update in place without remounting.",
    },
    {
      title: "Values",
      body: "Strings that carry a value are functions, such as `page: (n) => …` and `itemRange(from, to, total, noun)`.",
    },
    {
      title: "Keys",
      body: "The set holds the keys the navigation components use: breadcrumb, pagination, sidebar and outline, version, language, workspace and account menus, tab strips and the app shell. Add a key to `LocaleLabels` and to each built-in set when a component needs a new string.",
    },
  ],
  api: [
    {
      name: "LocaleProvider",
      props: [
        {
          name: "locale",
          type: "string",
          description: "BCP 47 tag. Picks a built-in label set when one matches.",
        },
        {
          name: "labels",
          type: "Partial<LocaleLabels>",
          description: "Overrides on top of the locale's set.",
        },
      ],
    },
    {
      name: "useLocale",
      description: "Returns `{ locale, labels }` for your own components.",
      props: [],
    },
    {
      name: "localeLabels",
      description: "The built-in sets, keyed by tag; spread one to start a new language.",
      props: [],
    },
    {
      name: "LocaleText",
      description: "`<LocaleText label=\"backToTop\" />` renders one string label, so a component without client code can show it.",
      props: [
        {
          name: "label",
          type: "LocaleTextKey",
          required: true,
          description: "A key whose label is a string.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
