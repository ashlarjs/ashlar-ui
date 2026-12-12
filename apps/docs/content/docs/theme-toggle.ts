import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["The light and dark switch in an app header or settings page."],
  whenNotToUse: ["Choosing an accent colour: use your theme settings."],
  accessibility: [
    "Each control is a labelled button that names the theme it switches to.",
    "Under reduced motion the theme swaps without the circular reveal.",
  ],
  usage: {
    imports: `import { ThemeSwitch, ThemeToggle } from "@/components/ui/theme-toggle"`,
    code: `<ThemeToggle />`,
  },
  examples: [],
  notes: [
    {
      title: "Before paint",
      body: "Inline `getThemeScript()` in `<head>` so the first paint already has the stored theme.",
    },
  ],
  api: [
    {
      name: "ThemeToggle",
      extends: "button",
      props: [
        {
          name: "iconSize",
          type: "number",
          default: "16",
          description: "Icon size in px.",
        },
        {
          name: "variant",
          type: '"raised" | "ghost"',
          description:
            '"raised" (default): round card button. "ghost": 28px toolbar button.',
        },
        {
          name: "modes",
          type: '"binary" | "tri"',
          description:
            '"binary" (default) flips light and dark. "tri" cycles light, dark and system.',
        },
      ],
    },
    {
      name: "ThemeSwitch",
      props: [
        {
          name: "modes",
          type: '"binary" | "tri"',
          description:
            '"binary" (default) shows light and dark; "tri" adds system.',
        },
        {
          name: "size",
          type: '"xs" | "sm" | "default" | "lg"',
        },
      ],
    },
  ],
} satisfies ComponentDoc;
