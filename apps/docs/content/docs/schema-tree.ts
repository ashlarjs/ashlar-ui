import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Documenting an API payload or config schema: an order, a fill, a webhook body",
    "Nested objects and arrays that readers open level by level",
    "`oneOf` / `anyOf` payloads, shown as tabs",
  ],
  whenNotToUse: [
    "Flat reference content without nesting: use [Simple Table](/docs/simple-table)",
    "Browsing actual data rather than its shape: use [Table](/docs/table)",
  ],
  accessibility: [
    "Rows use table roles with the property name as the row header; in the stacked layout the column headers stay available to screen readers",
    "An expandable name is a button with `aria-expanded` and `aria-controls`",
    "Options are tabs: arrow keys move between them and the panel follows",
    "Markers (required, read-only, deprecated) are text, not colour alone",
  ],
  usage: {
    imports: `import { SchemaTree } from "@/components/ui/schema-tree"`,
    code: `<SchemaTree
  schema={{
    type: "object",
    required: ["name"],
    properties: {
      name: { type: "string", description: "The pet's name." },
      tags: { type: "array", items: { type: "string" } },
    },
  }}
/>`,
  },
  examples: [
    {
      id: "options",
      title: "One Of",
      description: "Use when a field takes one of several shapes.",
    },
    {
      id: "stacked",
      title: "Narrow Column",
    },
    {
      id: "markdown",
      title: "Markdown Descriptions",
      description:
        "Use when schema descriptions are written in Markdown and arrive as strings.",
    },
    {
      id: "render",
      title: "Custom Descriptions",
      description:
        "Use when you already have a renderer, or descriptions need more than inline Markdown.",
    },
  ],
  notes: [
    {
      title: "Schema",
      body: "Reads `type` (a string or a list), `properties`, `required` (names on the parent, or `true` on the property), `items`, `enum`, `const`, `default`, `format`, `title`, `description`, `readOnly`, `deprecated`, `nullable`, `oneOf` and `anyOf`. Resolve `$ref` before passing the schema in; other keywords are ignored.",
    },
    {
      title: "Types",
      body: "Arrays show their items' type with `[]` (`Pet[]` when the items have a `title`, `object[]` otherwise), a `format` shows as `string<date-time>`, and a list of types or `nullable` joins with `|`. An array row expands to its items' properties. `schemaTypeLabel` returns the same label for your own layout.",
    },
    {
      title: "Layout",
      body: 'The tree is its own size container. From 32rem wide it shows property, type and description columns that line up across every level; below that each row stacks its name and type over its description, so it reads on a 390px phone without scrolling sideways. `layout="stacked"` keeps the stacked rows at any width.',
    },
    {
      title: "Accessibility",
      body: "Rows use table roles with the property name as the row header; in the stacked layout the column headers stay available to screen readers. An expandable name is a button with `aria-expanded`. Options are tabs, so arrow keys move between them. Marker and column words come from `labels`.",
    },
  ],
  api: [
    {
      name: "SchemaTree",
      extends: "div",
      props: [
        {
          name: "schema",
          type: "SchemaNode",
          required: true,
          description: "An object schema. An array schema shows its items.",
        },
        {
          name: "defaultExpandDepth",
          type: "number",
          default: "1",
          description: "Rows above this depth start open.",
        },
        {
          name: "layout",
          type: `"auto" | "stacked"`,
          default: `"auto"`,
          description:
            "Columns from 32rem of the tree's width, or always stacked.",
        },
        {
          name: "renderName",
          type: "(row: SchemaRowContext) => JSX.Element",
          description: "Replaces the property name.",
        },
        {
          name: "renderType",
          type: "(row: SchemaRowContext) => JSX.Element",
          description: "Replaces the type label.",
        },
        {
          name: "renderDescription",
          type: "(row: SchemaRowContext) => JSX.Element",
          description:
            "Replaces the description, for example with your own Markdown renderer. Wins over `descriptionFormat`.",
        },
        {
          name: "descriptionFormat",
          type: `"text" | "markdown"`,
          default: `"text"`,
          description:
            "`markdown` renders code, emphasis, strong and links in string descriptions. HTML stays text; links keep http(s), relative and `#` targets only.",
        },
        {
          name: "labels",
          type: "Partial<SchemaTreeLabels>",
          description:
            "Interface words (column headers, markers, Allowed values, One of / Any of), for other languages.",
        },
      ],
      dataAttributes: [
        {
          name: "data-layout",
          description: "The layout prop.",
        },
        {
          name: "data-depth",
          description: "On each row, its nesting level from 0.",
        },
        {
          name: "data-open",
          description: "On an expandable row while it is open.",
        },
      ],
    },
    {
      name: "SchemaRowContext",
      description: "What a render override receives.",
      props: [
        {
          name: "name",
          type: "string",
          description: "Property name; empty for an option without properties.",
        },
        {
          name: "path",
          type: "string",
          description: "Names from the root, with `[]` for array levels.",
        },
        {
          name: "depth",
          type: "number",
          description: "Nesting level from 0.",
        },
        {
          name: "required",
          type: "boolean",
          description: "Whether the parent requires it.",
        },
        {
          name: "schema",
          type: "SchemaNode",
          description: "The property's schema.",
        },
      ],
    },
    {
      name: "schemaTypeLabel",
      description: "Returns the type label a row shows.",
      props: [
        {
          name: "schema",
          type: "SchemaNode",
          required: true,
          description: "The schema to label.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
