import { PreviewLink } from "@ashlar-ui/ui/components/preview-link";

export default function PreviewLinkDemo() {
  return (
    <p class="max-w-md text-ui leading-relaxed text-muted-foreground">
      The table and chart parts come from the{" "}
      <PreviewLink
        href="/docs/"
        preview={{
          site: "AshlarUI",
          icon: "/icon.svg",
          image: "/og.png",
          title: "Calm, dense components for SolidJS 2",
          description: "Accessible parts at native desktop density, themed entirely by tokens.",
        }}
      >
        AshlarUI docs
      </PreviewLink>
      , and the evening palette in the{" "}
      <PreviewLink
        href="/docs/carousel/"
        preview={{
          site: "AshlarUI",
          icon: "/icon.svg",
          image: "/examples/dusk.svg",
          title: "Carousel",
          description: "Slides that snap, with buttons, dots and swipe, for galleries and onboarding.",
        }}
      >
        carousel example
      </PreviewLink>
      .
    </p>
  );
}
