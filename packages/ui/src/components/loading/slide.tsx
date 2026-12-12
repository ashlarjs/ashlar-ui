/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { spinnerRoot, step, cssVars, type SpinnerProps } from "./shared";

const DOT = 34;

const GAP = 20;

const MARGIN = (100 - 2 * DOT - GAP) / 2;

const FAR = `${(((DOT + GAP) / DOT) * 100).toFixed(1)}%`;

const RESTS = [
  `translate(${FAR}, 0)`,
  "translate(0, 0)",
  `translate(0, ${FAR})`,
];

export function Slide(props: SpinnerProps) {
  return (
    <div {...spinnerRoot("slide", props)}>
      {RESTS.map((rest, index) => (
        <div
          class="ld-slide-dot"
          style={cssVars({ ...step(index), "--ld-slide-rest": rest })}
        />
      ))}
    </div>
  );
}
