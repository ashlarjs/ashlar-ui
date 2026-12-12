/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { spinnerRoot, cssVars, type SpinnerProps } from "./shared";

const BLOCKS = [
  { x: 1, y: 1 },
  { x: -1, y: 1 },
  { x: 1, y: -1 },
  { x: -1, y: -1 },
];

const GAP = 24;

const GAP_IN = 8;

const BLOCK = (100 - GAP) / 2;

const PULL = `${(((GAP - GAP_IN) / 2 / BLOCK) * 100).toFixed(1)}%`;

export function Gather(props: SpinnerProps) {
  return (
    <div {...spinnerRoot("gather", props)}>
      <div class="ld-gather-group">
        {BLOCKS.map(({ x, y }) => (
          <div
            class="ld-gather-block"
            style={cssVars({ "--ld-gather-x": x, "--ld-gather-y": y })}
          />
        ))}
      </div>
    </div>
  );
}
