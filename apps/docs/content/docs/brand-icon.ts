import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Show a third-party product's logo beside its name: integrations, sign-in providers, \"works with\" rows.",
  ],
  whenNotToUse: [
    "Interface icons (close, search, chevrons): use the icon set.",
    "Your own product's wordmark in the header: render its SVG directly.",
  ],
  accessibility: [
    "Decorative by default (`aria-hidden`) for marks beside a visible name.",
    "Pass `title` when the mark stands alone; it becomes `role=\"img\"` with that name.",
    "`color=\"current\"` follows the text colour, so a mark inside a control keeps the control's contrast.",
  ],
  usage: {
    imports: `import { BrandIcon } from "@/components/ui/brand-icon"
import { GitHubDark, GitHubLight } from "./logos"`,
    code: `<BrandIcon icon={{ light: GitHubLight, dark: GitHubDark }} title="GitHub" />`,
  },
  examples: [
    {
      id: "colors",
      title: "Color modes",
      description: "Use the default brand palette in lists and cards, or switch to the current text color in controls and toolbars.",
    },
    {
      id: "sizes",
      title: "Sizes",
      description: "`size` sets width and height in pixels.",
    },
  ],
  notes: [
    {
      title: "Where the logos come from",
      body: "BrandIcon draws no logos itself: pass a Solid component that renders the brand's `<svg>` (from the brand's press kit or an SVG logo set, under its licence). Keep each logo in its own file and import only the ones you use. Trademarks belong to their owners. The demos use made-up marks.",
    },
    {
      title: "Light and dark pairs",
      body: "Logos that ship separate Light and Dark exports accept a `{ light, dark }` object and toggle visibility via `dark:hidden` and `dark:block`.",
    },
  ],
  api: [
    {
      name: "BrandIcon",
      description: "Renders a brand's SVG component, a light/dark pair, or any Solid SVG component.",
      props: [
        {
          name: "icon",
          type: "BrandIconSource",
          required: true,
          description: "An SVG component `(props) => JSX.Element` or a `{ light, dark }` pair.",
        },
        {
          name: "color",
          type: `"brand" | "current"`,
          default: `"brand"`,
          description: "`brand` keeps the logo's own colours; `current` overrides SVG fills and strokes with `currentColor`.",
        },
        {
          name: "size",
          type: "number",
          default: "18",
          description: "Width and height attributes applied to the SVG in pixels.",
        },
        {
          name: "title",
          type: "string",
          description: "Accessible label exposed with `role=\"img\"`; omit when decorative next to visible text.",
        },
        {
          name: "name",
          type: "string",
          description: "Optional brand identifier reflected onto the `data-brand` attribute.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
