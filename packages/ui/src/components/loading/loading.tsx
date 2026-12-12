/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { spinnerRoot, step, type SpinnerProps } from "./shared";

const BLOCK = "M0 0h1v1H0zM2 0h1v1H2zM0 2h1v1H0zM2 2h1v1H2z";

const SEGMENTS = [
  { x: 12, y: 6 },
  { x: 10, y: 10 },
  { x: 6, y: 12 },
  { x: 2, y: 10 },
  { x: 0, y: 6 },
  { x: 2, y: 2 },
  { x: 6, y: 0 },
  { x: 10, y: 2 },
];

export function Loading(props: SpinnerProps) {
  return (
    <svg
      {...spinnerRoot("loading", props)}
      fill="currentColor"
      viewBox="0 0 15 15"
    >
      {SEGMENTS.map(({ x, y }, segment) => (
        <path
          class="ld-loading-segment"
          d={BLOCK}
          style={step(segment)}
          transform={`translate(${x} ${y})`}
        />
      ))}
    </svg>
  );
}
