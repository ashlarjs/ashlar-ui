import { Show, createSignal } from "solid-js"
import { BottomStack } from "@ashlar-ui/ui/components/bottom-stack"
import { Button } from "@ashlar-ui/ui/components/button"
import { ConsentBanner } from "@ashlar-ui/ui/components/consent-banner"

export default function ConsentBannerDemo() {
  const [answer, setAnswer] = createSignal<string | null>(null)

  return (
    <div class="flex w-full max-w-xl flex-col items-center gap-3">
      <div class="relative h-80 w-full overflow-hidden rounded-2xl bg-background shadow-raised">
        <div class="flex flex-col gap-2.5 p-5" aria-hidden="true">
          <div class="h-5 w-48 rounded-full bg-foreground/15" />
          <div class="h-3 w-full rounded-full bg-foreground/8" />
          <div class="h-3 w-4/5 rounded-full bg-foreground/8" />
        </div>
        <BottomStack class="absolute">
          <ConsentBanner
            open={answer() === null}
            policyHref="#consent-banner"
            onAccept={() => setAnswer("Allowed")}
            onDecline={() => setAnswer("Declined")}
          />
        </BottomStack>
      </div>
      <Show when={answer()}>
        <Button variant="secondary" size="sm" onClick={() => setAnswer(null)}>
          {answer()}. Ask again
        </Button>
      </Show>
    </div>
  );
}
