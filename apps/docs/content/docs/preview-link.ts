import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Links in running text, comments or docs where a glance at the destination saves a click.",
    "References to your own pages, tickets or records whose title and image you can provide.",
  ],
  whenNotToUse: [
    "Details about a person or object rather than a page: use a [Hover Card](/docs/hover-card) with your own layout.",
    "Navigation menus and buttons: a preview on every item gets in the way.",
  ],
  accessibility: [
    "The link stays an ordinary link. The card opens on hover and on keyboard focus, and focus stays on the link.",
    "The card is a glance, not the only route to its content: everything in it is on the linked page.",
    "While loading, the skeleton is announced as Loading preview.",
  ],
  usage: {
    imports: `import { PreviewLink } from "@/components/ui/preview-link"`,
    code: `<PreviewLink href="https://example.com/post" load={(href) => fetch(\`/api/preview?url=\${encodeURIComponent(href)}\`).then((r) => r.json())}>
  the launch post
</PreviewLink>`,
  },
  examples: [
    { id: "load", title: "Loaded on Open", description: "Fetched once per URL with a skeleton meanwhile; a page without metadata shows its address." },
  ],
  notes: [
    {
      title: "Where previews come from",
      body: "Browsers can't read another site's metadata directly, so `load` usually calls an endpoint of yours that fetches the page and returns its title, description and image (Open Graph tags). Nothing is fetched from third parties for you.",
    },
  ],
  api: [
    {
      name: "PreviewLink",
      description: "A link with a preview card. Other anchor attributes, such as target and rel, pass through.",
      props: [
        { name: "href", type: "string", required: true },
        { name: "preview", type: "LinkPreview", description: "The preview, when you already have it: title, description, image, imageAlt, site, icon." },
        { name: "load", type: "(href: string) => Promise<LinkPreview | null>", description: "Fetches the preview on first open; cached per URL. Null or a rejection shows the address." },
        { name: "openDelay", type: "number", default: "500" },
        { name: "closeDelay", type: "number", default: "300" },
        { name: "side", type: '"top" | "bottom" | "left" | "right"', default: '"bottom"' },
        { name: "align", type: '"start" | "center" | "end"', default: '"start"' },
        { name: "cardClass", type: "string", description: "Classes for the card." },
        { name: "disabled", type: "boolean", description: "Never opens." },
      ],
    },
  ],
} satisfies ComponentDoc;
