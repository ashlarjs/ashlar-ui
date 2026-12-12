/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { omit } from "solid-js";
import { spinnerRoot, linecap, spinClass, type SpinnerProps, type EasingProps, type CapProps } from "./shared";

export interface RingProps extends SpinnerProps, EasingProps, CapProps {}

export function Ring(props: RingProps) {
  const rest = omit(props, "cap", "easing");
  return (
    <svg
      {...spinnerRoot("ring", rest)}
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        cx="12"
        cy="12"
        opacity="0.2"
        r="10"
        stroke="currentColor"
        stroke-width="2.5"
      />
      <circle
        class={spinClass("ring", props.easing)}
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        stroke-dasharray="16 46.8"
        stroke-linecap={linecap(props.cap)}
        stroke-width="2.5"
      />
    </svg>
  );
}
