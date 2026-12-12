/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { omit } from "solid-js";
import { spinnerRoot, linecap, spinClass, type SpinnerProps, type EasingProps, type CapProps } from "./shared";

export interface DualProps extends SpinnerProps, EasingProps, CapProps {}

export function Dual(props: DualProps) {
  const rest = omit(props, "cap", "easing");
  return (
    <svg
      {...spinnerRoot("dual", rest)}
      fill="none"
      stroke="currentColor"
      stroke-linecap={linecap(props.cap)}
      stroke-width="2.5"
      viewBox="0 0 24 24"
    >
      <circle
        class={spinClass("dual", props.easing)}
        cx="12"
        cy="12"
        r="10"
        stroke-dasharray="18 44.8"
      />
      <circle
        class={`ld-dual-inner ${spinClass("dual", props.easing)}`}
        cx="12"
        cy="12"
        r="5.5"
        stroke-dasharray="10 24.6"
      />
    </svg>
  );
}
