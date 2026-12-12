/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { spinnerRoot, step, type SpinnerProps, STEP_VAR } from "./shared";

const DOTS = [0, 1];

const APART = `calc((var(${STEP_VAR}) * 2 - 1) * 5px) 0`;

export function Split(props: SpinnerProps) {
  return (
    <svg
      {...spinnerRoot("split", props)}
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      {DOTS.map((dot) => (
        <circle
          class="ld-split-dot"
          cx="12"
          cy="12"
          r="4"
          style={step(dot)}
        />
      ))}
    </svg>
  );
}
