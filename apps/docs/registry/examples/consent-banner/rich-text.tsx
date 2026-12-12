import { ConsentBanner } from "@ashlar-ui/ui/components/consent-banner"

export default function ConsentBannerRichText() {
  return (
    <div class="w-full max-w-sm">
      <ConsentBanner placement="inline" onCustomize={() => {}}>
        We use <strong>analytics</strong> and a <code class="rounded-sm bg-muted px-1 py-px font-mono text-ui-sm text-foreground">session</code> cookie. See{" "}
        <a href="#consent-banner" class="font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground">
          what we collect
        </a>
        .
      </ConsentBanner>
    </div>
  );
}
