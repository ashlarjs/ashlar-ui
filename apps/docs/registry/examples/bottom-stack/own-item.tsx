import { Show, createSignal } from "solid-js"
import { BottomStack, BottomStackItem } from "@ashlar-ui/ui/components/bottom-stack"
import { Button } from "@ashlar-ui/ui/components/button"
import { MediaBar } from "@ashlar-ui/ui/components/media-bar"

export default function BottomStackOwnItem() {
  const [saved, setSaved] = createSignal(false)
  const [playing, setPlaying] = createSignal(false)

  return (
    <div class="flex w-full max-w-xl flex-col items-center gap-3">
      <div class="relative h-72 w-full overflow-hidden rounded-2xl bg-background shadow-raised">
        <div class="flex flex-col gap-2.5 p-5" aria-hidden="true">
          <div class="h-5 w-40 rounded-full bg-foreground/15" />
          <div class="h-3 w-full rounded-full bg-foreground/8" />
          <div class="h-3 w-3/5 rounded-full bg-foreground/8" />
        </div>
        <BottomStack class="absolute">
          <MediaBar playing={playing()} onPlayingChange={setPlaying} activity="playing" />
          <Show when={!saved()}>
            <BottomStackItem order={10} class="self-stretch">
              <div class="flex w-full items-center justify-between gap-3 rounded-2xl bg-popover p-3 ps-4 text-ui shadow-surface">
                <span class="text-muted-foreground">You have unsaved changes.</span>
                <Button size="sm" onClick={() => setSaved(true)}>
                  Save
                </Button>
              </div>
            </BottomStackItem>
          </Show>
        </BottomStack>
      </div>
      <Show when={saved()}>
        <Button variant="secondary" size="sm" onClick={() => setSaved(false)}>
          Edit again
        </Button>
      </Show>
    </div>
  );
}
