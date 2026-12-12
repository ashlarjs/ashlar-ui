import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Showing where a page sits in a deep hierarchy (files, settings, catalogues).",
    "Letting people jump back up several levels in one click.",
  ],
  whenNotToUse: [
    "A flat site with one or two levels: the page title is enough.",
    "Step-by-step progress through a flow: use a Stepper.",
    "Switching between sibling views: use Tabs.",
  ],
  accessibility: [
    "Renders a `nav` landmark labelled \"Breadcrumb\" (from the locale) around an ordered list.",
    "The current page carries `aria-current=\"page\"`; separators are hidden from assistive technology.",
    "The \"…\" button names itself \"Show hidden breadcrumbs\" and opens a menu navigable with arrow keys; `Esc` closes it and returns focus.",
    "A label cut short shows its full name as a hover title.",
  ],
  usage: {
    imports: `import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"`,
    code: `<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem>
      <BreadcrumbLink href="/">Home</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbPage>Components</BreadcrumbPage>
    </BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>`,
  },
  composition: `Breadcrumb
└── BreadcrumbList
    ├── BreadcrumbItem
    │   ├── BreadcrumbLink
    │   ├── BreadcrumbEllipsis
    │   └── BreadcrumbPage
    └── BreadcrumbSeparator

BreadcrumbTrail (renders all of the above from items)`,
  examples: [
    {
      id: "custom-separator",
      title: "Custom Separator",
      description: "Use a custom separator, like a slash, for file paths.",
    },
    {
      id: "with-icons",
      title: "With Icons",
    },
    {
      id: "trail-options",
      title: "Trail Options",
    },
    {
      id: "static-ellipsis",
      title: "Static Ellipsis",
      description: "Use a static ellipsis when the hidden crumbs aren't worth navigating to.",
    },
    {
      id: "sizes",
      title: "Sizes",
    },
    {
      id: "fit",
      title: "Fit to width",
      description: "With `fit`, crumbs fold into the menu one at a time while the row is too narrow. Drag the corner to resize.",
    },
  ],
  notes: [
    {
      title: "Motion",
      body: "Each crumb fades and slides in 4px when it mounts, e.g. when navigating deeper. With reduced motion it appears at once.",
    },
    {
      title: "Accessibility",
      body: "`Breadcrumb` is a `nav` labelled \"Breadcrumb\". `BreadcrumbPage` is marked `aria-current=\"page\"`, and separators are hidden from screen readers.",
    },
  ],
  api: [
    {
      name: "Breadcrumb",
      extends: "nav",
      props: [
        {
          name: "aria-label",
          type: "string",
          default: `"Breadcrumb"`,
          description: "Accessible name of the nav.",
        },
      ],
    },
    {
      name: "BreadcrumbList",
      description: "Wrapping row of crumbs.",
      extends: "ol",
      props: [
        {
          name: "size",
          type: `"sm" | "default" | "lg"`,
          default: `"default"`,
          description: "Crumb height 24, 28 or 32px and text size, for every part inside.",
        },
      ],
      dataAttributes: [
        {
          name: "data-size",
          description: "The `size` value.",
        },
      ],
    },
    {
      name: "BreadcrumbItem",
      description: "One crumb; fades in on mount.",
      extends: "li",
      props: [],
    },
    {
      name: "BreadcrumbLink",
      description: "A link crumb. Icons inside it, or inside `BreadcrumbPage`, are sized to 14px.",
      extends: "a",
      props: [
        {
          name: "as",
          type: "ValidComponent",
          default: `"a"`,
          description: "Element or component to render, e.g. a router `Link`.",
        },
      ],
    },
    {
      name: "BreadcrumbPage",
      description: "The current page, with `aria-current=\"page\"`.",
      extends: "span",
      props: [],
    },
    {
      name: "BreadcrumbSeparator",
      extends: "li",
      props: [
        {
          name: "children",
          type: "JSX.Element",
          default: "<ChevronRightIcon />",
          description: "Separator glyph.",
        },
      ],
    },
    {
      name: "BreadcrumbEllipsis",
      description: "The \"…\" crumb. With `items` it is a button that opens a menu of the hidden crumbs; without them it is a plain marker.",
      extends: "span",
      props: [
        {
          name: "items",
          type: "{ label: JSX.Element; href?: string; icon?: JSX.Element; onClick?: () => void }[]",
          description: "Hidden crumbs listed in the menu.",
        },
        {
          name: "label",
          type: "string",
          default: `"Show hidden breadcrumbs"`,
          description: "Accessible name of the menu button.",
        },
      ],
      dataAttributes: [
        {
          name: "data-expanded",
          description: "Present on the menu button while its menu is open.",
        },
      ],
    },
    {
      name: "BreadcrumbTrail",
      description: "Renders a whole breadcrumb from `items`; the last item is the current page.",
      extends: "nav",
      props: [
        {
          name: "size",
          type: `"sm" | "default" | "lg"`,
          default: `"default"`,
          description: "Passed to `BreadcrumbList`.",
        },
        {
          name: "items",
          type: "{ label: JSX.Element; title?: string; href?: string; icon?: JSX.Element; onClick?: () => void }[]",
          required: true,
          description: "Crumbs from root to current page. An item with only `onClick` renders as a button; `title` is the full name shown on hover when a long label is cut short.",
        },
        {
          name: "maxItems",
          type: "number",
          default: "4",
          description: "Collapse the middle once there are more items than this.",
        },
        {
          name: "itemsBeforeCollapse",
          type: "number",
          default: "1",
          description: "Crumbs kept before the ellipsis.",
        },
        {
          name: "itemsAfterCollapse",
          type: "number",
          default: "2",
          description: "Crumbs kept after the ellipsis.",
        },
        {
          name: "separator",
          type: `"chevron" | "slash" | JSX.Element`,
          default: `"chevron"`,
          description: "What sits between crumbs.",
        },
        {
          name: "fit",
          type: "boolean",
          default: "false",
          description: "Also fold crumbs into the menu, one at a time, while the row is too narrow for them. Labels are capped at 200px and shorten with an ellipsis.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
