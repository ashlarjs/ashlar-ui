import { Show, createSignal } from "solid-js"
import { BottomStack } from "@ashlar-ui/ui/components/bottom-stack"
import { Button } from "@ashlar-ui/ui/components/button"
import { ConsentBanner } from "@ashlar-ui/ui/components/consent-banner"
import { MediaBar } from "@ashlar-ui/ui/components/media-bar"

export default function BottomStackDemo() {
  const [playing, setPlaying] = createSignal(true)
  const [listening, setListening] = createSignal(true)
  const [consent, setConsent] = createSignal(true)

  return (
    <div class="flex w-full max-w-xl flex-col items-center gap-3">
      <div class="relative h-96 w-full overflow-hidden rounded-2xl bg-background shadow-raised">
        <div class="flex flex-col gap-2.5 p-5" aria-hidden="true">
          <div class="h-5 w-48 rounded-full bg-foreground/15" />
          <div class="h-3 w-full rounded-full bg-foreground/8" />
          <div class="h-3 w-4/5 rounded-full bg-foreground/8" />
          <div class="h-3 w-full rounded-full bg-foreground/8" />
        </div>
        <BottomStack class="absolute">
          <Show when={listening()}>
            <MediaBar playing={playing()} onPlayingChange={setPlaying} onStop={() => setListening(false)} />
          </Show>
          <ConsentBanner open={consent()} onAccept={() => setConsent(false)} onDecline={() => setConsent(false)} policyHref="#consent-banner" />
        </BottomStack>
      </div>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          setConsent(true)
          setListening(true)
        }}
      >
        Show both again
      </Button>
    </div>
  );
}
