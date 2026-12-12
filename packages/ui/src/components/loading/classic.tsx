/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { spinnerRoot, step, type SpinnerProps } from "./shared";

const BARS = Array.from({ length: 12 }, (_, index) => index);

export function Classic(props: SpinnerProps) {
  return (
    <div {...spinnerRoot("classic", props)}>
      <div class="ld-classic-inner">
        {BARS.map((bar) => (
          <div class="ld-classic-bar" style={step(bar)} />
        ))}
      </div>
    </div>
  );
}
