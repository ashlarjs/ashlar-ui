/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { omit } from "solid-js";
import { spinnerRoot, step, linecap, type SpinnerProps, type CapProps } from "./shared";

export interface CascadeProps extends SpinnerProps, CapProps {}

const RADII = [10.5, 7, 3.5];

const SLOTS = 24;

export function Cascade(props: CascadeProps) {
  const rest = omit(props, "cap");
  return (
    <svg
      {...spinnerRoot("cascade", rest)}
      fill="none"
      stroke="currentColor"
      stroke-linecap={linecap(props.cap)}
      stroke-width="2"
      viewBox="0 0 24 24"
    >
      {RADII.map((r, index) => {
        const circumference = 2 * Math.PI * r;
        return (
          <circle
            class="ld-cascade-arc"
            cx="12"
            cy="12"
            r={r}
            stroke-dasharray={`${circumference / 4} ${(circumference * 3) / 4}`}
            style={step(index)}
          />
        );
      })}
    </svg>
  );
}
