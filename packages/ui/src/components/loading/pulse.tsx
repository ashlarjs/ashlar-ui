/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { spinnerRoot, type SpinnerProps } from "./shared";

export function Pulse(props: SpinnerProps) {
  return (
    <svg
      {...spinnerRoot("pulse", props)}
      fill="none"
      viewBox="0 0 16 16"
    >
      <circle
        class="ld-pulse-ring"
        cx="8"
        cy="8"
        fill="currentColor"
        r="8"
      />
      <circle cx="8" cy="8" fill="currentColor" r="2" />
    </svg>
  );
}
