/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { omit } from "solid-js";
import { spinnerRoot, linecap, spinClass, type SpinnerProps, type EasingProps, type CapProps } from "./shared";

export interface TraceProps extends SpinnerProps, EasingProps, CapProps {}

const VIEW = 20;

const SIDE = 17.5;

const RADIUS = 4;

const PERIMETER = 4 * (SIDE - 2 * RADIUS) + 2 * Math.PI * RADIUS;

const DASH = 16;

const RECT = {
  height: SIDE,
  rx: RADIUS,
  width: SIDE,
  x: (VIEW - SIDE) / 2,
  y: (VIEW - SIDE) / 2,
};

export function Trace(props: TraceProps) {
  const rest = omit(props, "cap", "easing");
  return (
    <svg
      {...spinnerRoot("trace", rest)}
      fill="none"
      stroke="currentColor"
      stroke-width="2.5"
      viewBox={`0 0 ${VIEW} ${VIEW}`}
    >
      <rect {...RECT} opacity="0.2" />
      <rect
        {...RECT}
        class={spinClass("trace", props.easing)}
        stroke-dasharray={`${DASH} ${PERIMETER - DASH}`}
        stroke-linecap={linecap(props.cap)}
      />
    </svg>
  );
}
