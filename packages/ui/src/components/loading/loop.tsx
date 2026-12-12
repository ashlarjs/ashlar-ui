/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { omit } from "solid-js";
import { spinnerRoot, linecap, spinClass, type SpinnerProps, type EasingProps, type CapProps } from "./shared";

export interface LoopProps extends SpinnerProps, EasingProps, CapProps {}

const PATH =
  "M12 12c-2-2.7-3.6-4-5.5-4a4 4 0 0 0 0 8c1.9 0 3.5-1.3 5.5-4s3.6-4 5.5-4a4 4 0 0 1 0 8c-1.9 0-3.5-1.3-5.5-4z";

const LENGTH = 100;

const DASH = 30;

export function Loop(props: LoopProps) {
  const rest = omit(props, "cap", "easing");
  return (
    <svg
      {...spinnerRoot("loop", rest)}
      fill="none"
      stroke="currentColor"
      stroke-width="2.5"
      viewBox="0 0 24 24"
    >
      <path d={PATH} opacity="0.2" />
      <path
        class={spinClass("loop", props.easing)}
        d={PATH}
        pathLength={LENGTH}
        stroke-dasharray={`${DASH} ${LENGTH - DASH}`}
        stroke-linecap={linecap(props.cap)}
      />
    </svg>
  );
}
