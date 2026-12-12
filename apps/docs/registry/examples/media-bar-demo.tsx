import { For, Show, createEffect, createSignal, onCleanup } from "solid-js"
import { BottomStack } from "@ashlar-ui/ui/components/bottom-stack"
import { Button } from "@ashlar-ui/ui/components/button"
import { MediaBar, markSpeaking } from "@ashlar-ui/ui/components/media-bar"
import { HeadphonesIcon } from "@ashlar-ui/ui/icons"

const BLOCKS = [
  "Release notes",
  "Projects now open twice as fast on large workspaces.",
  "Search finds files by their path as well as their name.",
  "The sidebar remembers which folders you left open.",
]

export default function MediaBarDemo() {
  let article!: HTMLDivElement
  const [index, setIndex] = createSignal<number | null>(null)
  const [playing, setPlaying] = createSignal(false)

  // Stands in for speech: moves to the next block every two seconds.
  createEffect(
    () => [index(), playing()] as const,
    ([i, on]) => {
      if (i === null || !on) return
      const id = window.setTimeout(() => setIndex(i + 1 >= BLOCKS.length ? null : i + 1), 2000)
      return () => window.clearTimeout(id)
    },
  )

  createEffect(index, (i) => {
    markSpeaking(i === null ? null : (article.children[i] ?? null), { scroll: false })
    if (i === null) setPlaying(false)
  })

  onCleanup(() => markSpeaking(null))

  return (
    <div class="relative h-96 w-full max-w-xl overflow-hidden rounded-2xl bg-background shadow-raised">
      <div class="flex justify-end p-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setIndex(0)
            setPlaying(true)
          }}
        >
          <HeadphonesIcon data-icon="inline-start" />
          Listen
        </Button>
      </div>
      <div ref={article} class="flex flex-col gap-3 px-6 text-sm">
        <h3 class="text-lg font-semibold text-balance">{BLOCKS[0]}</h3>
        <For each={BLOCKS.slice(1)}>{(text) => <p>{text}</p>}</For>
      </div>
      <BottomStack class="absolute">
        <Show when={index() !== null}>
          <MediaBar
            playing={playing()}
            onPlayingChange={setPlaying}
            onStop={() => setIndex(null)}
            current={(index() ?? 0) + 1}
            total={BLOCKS.length}
          />
        </Show>
      </BottomStack>
    </div>
  );
}
