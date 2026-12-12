/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { omit } from "solid-js";
import { spinnerRoot, linecap, spinClass, type SpinnerProps, type EasingProps, type CapProps } from "./shared";

export interface SnakeProps extends SpinnerProps, EasingProps, CapProps {}

export function Snake(props: SnakeProps) {
  const rest = omit(props, "cap", "easing");
  return (
    <svg
      {...spinnerRoot("snake", rest)}
      fill="none"
      viewBox="0 0 24 24"
    >
      <g class={spinClass("snake", props.easing)}>
        <circle
          class="ld-snake-dash"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          stroke-linecap={linecap(props.cap)}
          stroke-width="2.5"
        />
      </g>
    </svg>
  );
}
