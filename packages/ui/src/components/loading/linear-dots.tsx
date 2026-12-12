/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { spinnerRoot, step, type SpinnerProps } from "./shared";

const DOTS = Array.from({ length: 3 }, (_, index) => index);

export function LinearDots(props: SpinnerProps) {
  return (
    <div {...spinnerRoot("linear-dots", props)}>
      {DOTS.map((dot) => (
        <div class="ld-linear-dots-dot" style={step(dot)} />
      ))}
    </div>
  );
}
