/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { spinnerRoot, step, type SpinnerProps } from "./shared";

const DOTS = Array.from({ length: 3 }, (_, index) => index);

export function Leap(props: SpinnerProps) {
  return (
    <div {...spinnerRoot("leap", props)}>
      {DOTS.map((index) => (
        <div class="ld-leap-wrapper" style={step(index)}>
          <div class="ld-leap-dot" />
        </div>
      ))}
    </div>
  );
}
