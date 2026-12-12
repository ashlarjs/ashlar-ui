/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { spinnerRoot, linecap, type SpinnerProps } from "./shared";

const TRAVEL = 11;

export function Scan(props: SpinnerProps) {
  return (
    <svg
      {...spinnerRoot("scan", props)}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <rect
        height="18"
        opacity="0.2"
        rx="4"
        stroke-width="2"
        width="18"
        x="3"
        y="3"
      />
      <line
        class="ld-scan-line"
        stroke-linecap="round"
        stroke-width="2.5"
        x1="7.5"
        x2="16.5"
        y1="6.5"
        y2="6.5"
      />
    </svg>
  );
}
