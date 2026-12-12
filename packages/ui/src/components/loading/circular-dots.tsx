/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { spinnerRoot, step, type SpinnerProps } from "./shared";

const DOTS = [
  [8, 1.5],
  [12.5962, 3.4038],
  [14.5, 8],
  [12.5962, 12.5962],
  [8, 14.5],
  [3.4038, 12.5962],
  [1.5, 8],
  [3.4038, 3.4038],
] as const;

export function CircularDots(props: SpinnerProps) {
  return (
    <svg
      {...spinnerRoot("circular-dots", props)}
      fill="currentColor"
      viewBox="0 0 16 16"
    >
      {DOTS.map(([cx, cy], index) => (
        <circle
          class="ld-circular-dots-dot"
          cx={cx}
          cy={cy}
          r="1.5"
          style={step(index)}
        />
      ))}
    </svg>
  );
}
