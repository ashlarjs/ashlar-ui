import { Show } from "solid-js"
import { Button } from "@ashlar-ui/ui/components/button"
import { clearConsent, ConsentBanner, useConsent } from "@ashlar-ui/ui/components/consent-banner"

const KEY = "docs-consent:v1"

export default function ConsentBannerRemember() {
  const answer = useConsent(() => KEY)

  return (
    <div class="flex w-full max-w-sm flex-col items-center gap-3">
      <ConsentBanner placement="inline" storageKey={KEY} policyHref="#consent-banner" />
      <Show when={answer()}>
        <div class="flex items-center gap-3 text-ui text-muted-foreground">
          <span>Stored answer: {answer()}</span>
          <Button variant="secondary" size="sm" onClick={() => clearConsent(KEY)}>
            Ask again
          </Button>
        </div>
      </Show>
    </div>
  );
}
