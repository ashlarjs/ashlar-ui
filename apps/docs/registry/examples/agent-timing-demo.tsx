import { Button } from "@ashlar-ui/ui/components/button";
import { ContinuousSlider } from "@ashlar-ui/ui/components/slider";
import { createSignal, onCleanup } from "solid-js";
import { AgentTiming } from "@ashlar-ui/ui/components/agent-timing";
export default function Demo() {
  const [now, seek] = createSignal(72);
  const [playing, set] = createSignal(false);
  let frame = 0;
  function pause() {
    cancelAnimationFrame(frame);
    set(false);
  }
  function play() {
    if (playing()) return pause();
    const from = now() >= 72 ? 0 : now();
    const start = performance.now();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function tick(time: number) {
      const elapsed = from + Math.max(0, time - start) / 180;
      const next = Math.min(72, reduced ? Math.floor(elapsed) : elapsed);
      seek(next);
      if (next >= 72) pause();
      else frame = requestAnimationFrame(tick);
    }
    set(true);
    tick(start);
  }
  onCleanup(() => {
    if (frame) cancelAnimationFrame(frame);
  });
  return (
    <div class="mx-auto w-full min-w-0 max-w-3xl">
      <AgentTiming
        hint="Select a signal to inspect its duration."
        title="Processing time"
        format={(v) => Math.floor(v) + "s"}
        now={now()}
        spans={[
          { id: "0", label: "Extract text", start: 0, duration: 12, lane: "Reader", parents: [] },
          {
            id: "1",
            label: "Find diagrams",
            start: 12,
            duration: 21,
            lane: "Vision",
            parents: ["0"],
          },
          {
            id: "2",
            label: "Group questions",
            start: 12,
            duration: 14,
            lane: "Editor",
            parents: ["0"],
          },
          {
            id: "3",
            label: "Check labels",
            start: 33,
            duration: 13,
            lane: "Reviewer",
            parents: ["1"],
          },
          {
            id: "4",
            label: "Verify answers",
            start: 26,
            duration: 24,
            lane: "Grader",
            parents: ["2"],
          },
          {
            id: "5",
            label: "Apply layout",
            start: 50,
            duration: 16,
            lane: "Editor",
            parents: ["3", "4"],
          },
          { id: "6", label: "Export", start: 66, duration: 6, lane: "Writer", parents: ["5"] },
        ]}
      />
      <div data-visualization="playback" class="mt-3 flex items-center gap-3 text-ui-sm">
        <Button size="sm" variant="ghost" type="button" class="min-w-16" onClick={play}>
          {playing() ? "Pause" : now() >= 72 ? "Replay" : "Play"}
        </Button>
        <ContinuousSlider
          step={1}
          aria-label="Elapsed time"
          class="min-w-0 flex-1 accent-chart-3"
          min={0}
          max={72}
          value={Math.floor(now())}
          onChange={(next) => {
            pause();
            seek(next);
          }}
        />
        <output class="w-16 text-end tabular-nums">{Math.floor(now())} / 72 s</output>
      </div>
    </div>
  );
}
