import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Features across a few plans or products, with included and excluded marks: pricing pages, broker or data-feed comparisons",
    "A long feature list grouped under headings",
  ],
  whenNotToUse: [
    "Arbitrary data in rows and columns: use [Simple Table](/docs/simple-table)",
    "More than about five columns on a phone: show one plan at a time instead",
  ],
  accessibility: [
    "A real `table`: plan names are column headers and feature labels row headers, so screen readers read the feature and plan with each mark",
    "Marks are never colour alone: the check and dash carry `Included` / `Not included` for screen readers",
    "Section headings span the row as `colgroup` headers",
  ],
  usage: {
    imports: `import { ComparisonTable } from "@/components/ui/comparison-table"`,
    code: `<ComparisonTable
  plans={[
    { id: "personal", name: "Personal" },
    { id: "team", name: "Team", highlighted: true },
  ]}
  features={[
    { label: "Unlimited projects", values: { personal: true, team: true } },
    { label: "Shared workspace", values: { personal: false, team: true } },
  ]}
/>`,
  },
  examples: [
    {
      id: "highlighted",
      title: "Recommended Plan",
      description:
        "Use on a pricing page to point at the plan most people pick.",
    },
    {
      id: "sections",
      title: "Sections",
      description: "Use when the list is long enough to need headings.",
    },
    {
      id: "sticky",
      title: "Sticky Header and Column",
      description:
        "Use when there are more plans or features than fit on screen.",
    },
  ],
  notes: [
    {
      title: "Values",
      body: "`true` draws the included check, `false`, `null` or a missing value draws the excluded dash, and anything else (a string, a number, a node) is shown as is. Both marks carry a screen-reader label (`Included` / `Not included`, set with `markLabels`).",
    },
    {
      title: "Semantics",
      body: "A real `table`: plan names are column headers, feature labels are row headers and section headings span the row as `colgroup` headers, so screen readers announce the feature and plan with each mark.",
    },
    {
      title: "Scrolling",
      body: "The surface scrolls both ways. `stickyHeader` needs `maxHeight` to have something to stick to; `stickyFeatureColumn` keeps the labels in view when the plans scroll sideways. Sticky cells paint the band opaquely so rows pass under them cleanly.",
    },
  ],
  api: [
    {
      name: "ComparisonTable",
      extends: "table",
      props: [
        {
          name: "plans",
          type: "ComparisonPlan[]",
          required: true,
          description:
            "Columns: `{ id, name, detail?, badge?, highlighted? }`.",
        },
        {
          name: "features",
          type: "ComparisonFeature[]",
          description:
            "Rows: `{ label, hint?, values }`, with one value per plan id.",
        },
        {
          name: "sections",
          type: "ComparisonSection[]",
          description:
            "Rows grouped under heading rows, `{ label?, features }`. Used instead of `features`.",
        },
        {
          name: "featureHeader",
          type: "ReactNode",
          default: `"Feature"`,
          description: "Header of the label column.",
        },
        {
          name: "highlight",
          type: "string",
          description:
            "Plan id to raise with a neutral fill. Overrides `highlighted` on the plans.",
        },
        {
          name: "stickyHeader",
          type: "boolean",
          default: "false",
          description: "Keep the header row in view inside `maxHeight`.",
        },
        {
          name: "stickyFeatureColumn",
          type: "boolean",
          default: "false",
          description:
            "Keep the label column in view while scrolling sideways.",
        },
        {
          name: "maxHeight",
          type: "number | string",
          description: "Height of the scrolling surface.",
        },
        {
          name: "containerClass",
          type: "string",
          description: "Class for the scrolling frame around the table.",
        },
        {
          name: "markLabels",
          type: "{ included: string; notIncluded: string }",
          default: `{ included: "Included", notIncluded: "Not included" }`,
          description: "Screen-reader words for the marks.",
        },
      ],
      dataAttributes: [
        {
          name: "data-highlighted",
          description: "On the header and cells of the highlighted plan.",
        },
      ],
    },
    {
      name: "ComparisonMark",
      description: "The mark for one value, for building your own layout.",
      props: [
        {
          name: "value",
          type: "ComparisonValue",
          required: true,
          description: "`true`, `false` / `null`, or content to show.",
        },
        {
          name: "labels",
          type: "{ included: string; notIncluded: string }",
          description: "Screen-reader words for the marks.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
