/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { omit } from "solid-js";
import { spinnerRoot, linecap, spinClass, type SpinnerProps, type EasingProps, type CapProps } from "./shared";

export interface ArcProps extends SpinnerProps, EasingProps, CapProps {}

export function Arc(props: ArcProps) {
  const rest = omit(props, "cap", "easing");
  return (
    <svg
      {...spinnerRoot("arc", rest)}
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        class={spinClass("arc", props.easing)}
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        stroke-dasharray="18 44.8"
        stroke-linecap={linecap(props.cap)}
        stroke-width="2.5"
      />
    </svg>
  );
}
