/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { omit } from "solid-js";
import { spinnerRoot, step, type SpinnerProps } from "./shared";

export type StepsRows = "double" | "single";

export const DEFAULT_STEPS_ROWS: StepsRows = "single";

export interface StepsProps extends SpinnerProps {
  rows?: StepsRows;
}

const SEGMENTS = [1, 7, 13, 19];

const ROWS: Record<StepsRows, number[]> = {
  double: [5, 13],
  single: [9],
};

const SLOTS = SEGMENTS.length * 2;

export function Steps(props: StepsProps) {
  const rest = omit(props, "rows");
  return (
    <svg
      {...spinnerRoot("steps", rest)}
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      {ROWS[(props.rows ?? DEFAULT_STEPS_ROWS)].map((y) =>
        SEGMENTS.map((x, index) => (
          <rect
            class="ld-steps-segment"
            height="6"
            rx="1.25"
            style={step(index)}
            width="4"
            x={x}
            y={y}
          />
        ))
      )}
    </svg>
  );
}
