import { PreviewLink, type LinkPreview } from "@ashlar-ui/ui/components/preview-link";

/** Stands in for an endpoint of yours that reads a page's metadata. */
const previews: Record<string, LinkPreview> = {
  "/docs/installation/": {
    site: "AshlarUI",
    icon: "/icon.svg",
    image: "/examples/morning.svg",
    title: "Installation",
    description: "Add the theme and copy components in with the shadcn CLI.",
  },
};

async function fetchPreview(href: string) {
  await new Promise((r) => setTimeout(r, 900));
  return previews[href] ?? null;
}

/** Loaded on first open and cached per URL. A link without metadata falls back to its address. */
export default function PreviewLinkLoad() {
  return (
    <p class="max-w-md text-ui leading-relaxed text-muted-foreground">
      Start with the{" "}
      <PreviewLink href="/docs/installation/" load={fetchPreview}>
        installation guide
      </PreviewLink>
      , then browse the{" "}
      <PreviewLink href="/docs/changelog/" load={fetchPreview}>
        changelog
      </PreviewLink>{" "}
      for what's new.
    </p>
  );
}
