/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { spinnerRoot, type SpinnerProps } from "./shared";

const LENGTH = 100;

export function Fill(props: SpinnerProps) {
  return (
    <svg
      {...spinnerRoot("fill", props)}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <circle cx="12" cy="12" opacity="0.2" r="10.25" stroke-width="2.5" />
      <circle
        class="ld-fill-pie"
        cx="12"
        cy="12"
        pathLength={LENGTH}
        r="3.75"
        stroke-width="7.5"
        transform="rotate(-90 12 12)"
      />
    </svg>
  );
}
