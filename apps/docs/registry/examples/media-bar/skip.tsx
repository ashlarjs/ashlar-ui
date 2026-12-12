import { createSignal } from "solid-js"
import { MediaBar } from "@ashlar-ui/ui/components/media-bar"

const TOTAL = 12

export default function MediaBarSkip() {
  const [playing, setPlaying] = createSignal(true)
  const [part, setPart] = createSignal(3)

  return (
    <MediaBar
      placement="inline"
      activity="playing"
      playing={playing()}
      onPlayingChange={setPlaying}
      onSkipBack={() => setPart((p) => Math.max(1, p - 1))}
      onSkipForward={() => setPart((p) => Math.min(TOTAL, p + 1))}
      onStop={() => setPlaying(false)}
      current={part()}
      total={TOTAL}
    />
  );
}
