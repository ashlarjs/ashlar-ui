import { For } from "solid-js";
import {
  Arc,
  Atom,
  Blocks,
  BouncingDots,
  Cascade,
  Chevrons,
  CircularDots,
  Classic,
  ClassicV2,
  Clock,
  Comet,
  Compass,
  Dual,
  Eclipse,
  Fill,
  Flip,
  Gather,
  Leap,
  LinearDots,
  Loading,
  Loop,
  Morph,
  Orbit,
  Phases,
  Pulse,
  Radar,
  Ring,
  Ripple,
  Scan,
  Slide,
  Snake,
  Split,
  Steps,
  Swirl,
  Trace,
  Typing,
  Wave,
} from "@ashlar-ui/ui/components/loading";

const ALL = [
  ["Arc", Arc],
  ["Atom", Atom],
  ["Blocks", Blocks],
  ["Bouncing dots", BouncingDots],
  ["Cascade", Cascade],
  ["Chevrons", Chevrons],
  ["Circular dots", CircularDots],
  ["Classic", Classic],
  ["Classic v2", ClassicV2],
  ["Clock", Clock],
  ["Comet", Comet],
  ["Compass", Compass],
  ["Dual", Dual],
  ["Eclipse", Eclipse],
  ["Fill", Fill],
  ["Flip", Flip],
  ["Gather", Gather],
  ["Leap", Leap],
  ["Linear dots", LinearDots],
  ["Loading", Loading],
  ["Loop", Loop],
  ["Morph", Morph],
  ["Orbit", Orbit],
  ["Phases", Phases],
  ["Pulse", Pulse],
  ["Radar", Radar],
  ["Ring", Ring],
  ["Ripple", Ripple],
  ["Scan", Scan],
  ["Slide", Slide],
  ["Snake", Snake],
  ["Split", Split],
  ["Steps", Steps],
  ["Swirl", Swirl],
  ["Trace", Trace],
  ["Typing", Typing],
  ["Wave", Wave],
] as const;

export default function LoadingDemo() {
  return (
    <div class="grid w-full grid-cols-3 gap-2 sm:grid-cols-6">
      <For each={ALL}>
        {([name, Indicator]) => (
          <div class="flex flex-col items-center gap-2 rounded-lg px-2 py-4 text-foreground">
            <Indicator size={24} />
            <span class="text-ui-xs text-muted-foreground">{name}</span>
          </div>
        )}
      </For>
    </div>
  );
}
