import { ContinuousSlider } from "@ashlar-ui/ui/components/slider";
import { createSignal } from "solid-js";
import { RunWindow } from "@ashlar-ui/ui/components/run-window";
import type { RunWindowRange } from "@ashlar-ui/ui/components/run-window";

const BOT_MARK = [".1...1.", "..111..", ".11111.", "1101011", "1111111", ".10101.", "..1.1.."];

export default function RunWindowDemo() {
  const [windowRange, setWindowRange] = createSignal<RunWindowRange>({
    startMinute: 540,
    endMinute: 1050,
  });
  const [nowMinute, setNowMinute] = createSignal(825);

  return (
    <div class="w-full min-w-0 mx-auto flex max-w-2xl flex-col gap-3 p-4">
      <RunWindow
        agentName="Support triage bot"
        value={windowRange()}
        nowMinute={nowMinute()}
        pixelMark={BOT_MARK}
        stepMinutes={15}
        minDurationMinutes={60}
        onChange={setWindowRange}
        labels={{
          activeNow: "Active now",
          outsideWindow: "Outside window",
          now: "Now",
          startsIn: "Starts in",
          endsIn: "Ends in",
          moveWindow: "Move allowed run window",
          resizeStart: "Adjust window start",
          resizeEnd: "Adjust window end",
        }}
      />
      <label class="flex items-center gap-3 text-ui-sm text-muted-foreground tabular-nums">
        <span>Preview current time</span>
        <ContinuousSlider
          aria-label="Preview current time"
          min={0}
          max={1439}
          step={15}
          value={nowMinute()}
          onChange={(next) => setNowMinute(next)}
          class="flex-1 accent-primary outline-none focus-key:underline"
        />
      </label>
    </div>
  );
}
