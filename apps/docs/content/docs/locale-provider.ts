import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Showing every component's built-in words (aria-labels, \"Page 2 of 9\", \"Clear\", \"Next month\") in the reader's language.",
    "Giving dates, numbers and Kobalte's keyboard direction one locale for the whole app.",
    "Renaming a built-in word for your product without forking a component.",
  ],
  whenNotToUse: [
    "Translating your own content: page text, table headers and option names are yours. Use `@solid-primitives/i18n` (or AshlarJS's messages) for those, the same library this provider is built on.",
    "Switching one component's language: wrap just that component in its own provider instead.",
  ],
  accessibility: [
    "Most built-in words are accessible names and live announcements, so translating them matters for screen-reader users even when nothing visible changes.",
    "The provider passes `locale` to Kobalte, so arrow keys, sliders and menus follow the reading direction of right-to-left languages.",
    "Set `lang` (and `dir`) on the page or region as well; the provider does not change the DOM.",
  ],
  usage: {
    imports: `import { LocaleProvider } from "@/components/ui/locale-provider"
import { ja } from "@/components/ui/locales/ja"`,
    code: `<LocaleProvider locale="ja" messages={ja}>
  <App />
</LocaleProvider>`,
  },
  examples: [
    {
      id: "japanese",
      title: "Words and dates",
      description: "`messages` gives the words; `locale` gives `Intl` the month and weekday names.",
    },
    {
      id: "overrides",
      title: "Overrides",
      description: "Change single keys for a subtree, or for one component through its `labels` prop.",
    },
    {
      id: "lazy",
      title: "Loading a language on demand",
      description: "In a browser-rendered app, read an async memo into `messages`; `<Loading>` shows its fallback until the first language arrives. On server-rendered pages, import locales statically: functions in them can't be sent for hydration.",
    },
    {
      id: "own-component",
      title: "Your own components",
      description: "`useI18n()` and `useFormatLocale()` read the same locale, direction and words.",
    },
  ],
  notes: [
    {
      title: "One locale, three jobs",
      body: "`locale` is a BCP 47 tag. It sets the locale for `Intl` in every component (calendars, charts, tables, relative times), the reading direction, and Kobalte's `I18nProvider`. `messages` sets the words. Without a provider, components speak English and format with en-US until hydrated, then with the browser's language, so server and client markup match.",
    },
    {
      title: "Languages",
      body: "English (`en`) is built in. `locale-zh-hant`, `locale-zh-hans` and `locale-ja` are separate registry items (`npx shadcn add …/r/locale-ja.json`), each a full translation in `components/ui/locales/`. To add a language, copy `locales/en.ts`, translate every value and type it `UiMessages`: TypeScript fails on a missing key.",
    },
    {
      title: "Shape",
      body: "Messages are one object with a namespace per component, named after its file in camelCase: `pagination`, `dataTable`, `datePicker`. Each namespace is flat. Words that carry a value are functions with typed arguments, such as `pagination.pageOf(n, count)`, so word order and plurals stay in the translator's hands.",
    },
    {
      title: "Merging",
      body: "`messages` is deep-merged over the parent provider's, key by key, so a nested provider only lists what changes. A component's own `labels` prop (on the components that have one) is merged over its namespace for that instance and wins over every provider. A text prop such as `placeholder` or `aria-label` wins over both.",
    },
    {
      title: "Changing language",
      body: "Change `locale` and `messages` on the existing provider. Components read their words reactively, so they update in place without remounting. In a browser-rendered app, `messages` may come from an async memo (`createMemo(() => import(\"./locales/ja\").then((m) => m.ja))`) inside `<Loading>`. On server-rendered pages, import the locales statically: Solid sends async values to the browser for hydration, and the functions in a locale can't be sent.",
    },
    {
      title: "Building components",
      body: "In a component, call `const labels = useLabels(\"myComponent\", () => props.labels)` and read `labels().save`. Format with `useFormatLocale(() => props.locale)`. Add the namespace to `locales/en.ts` and to every file in `locales/`; the test suite checks they cover every key.",
    },
  ],
  api: [
    {
      name: "LocaleProvider",
      props: [
        {
          name: "locale",
          type: "string",
          description: "BCP 47 tag for `Intl`, reading direction and Kobalte. Inherits the parent's when unset.",
        },
        {
          name: "messages",
          type: "UiMessagesInput",
          description: "Words, deep-merged over the parent's. Pass a full locale such as `ja`, only the keys to change, or an async memo's value (browser-rendered apps).",
        },
      ],
    },
    {
      name: "useI18n",
      description: "Returns `{ locale, dir, messages, t }`. `t(\"pagination.pageOf\", 2, 9)` looks a word up by its dotted path.",
      props: [],
    },
    {
      name: "useLabels",
      description: "`useLabels(namespace, own?)` returns an accessor for one namespace with the defined keys of `own()` on top.",
      props: [],
    },
    {
      name: "useFormatLocale",
      description: "`useFormatLocale(own?)` returns the locale to give `Intl`: `own()`, else the provider's, else en-US until hydrated and the browser's after.",
      props: [],
    },
    {
      name: "mergeMessages",
      description: "`mergeMessages(base, over)` deep-merges two message objects, skipping `undefined`. Useful to start a language from another.",
      props: [],
    },
    {
      name: "LocaleText",
      description: "`<LocaleText path=\"outline.backToTop\" />` renders one string word, so markup without client code can show it.",
      props: [
        {
          name: "path",
          type: "UiTextPath",
          required: true,
          description: "Dotted path to a word that is a string.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
