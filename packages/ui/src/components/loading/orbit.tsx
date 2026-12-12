/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { omit } from "solid-js";
import { spinnerRoot, spinClass, type SpinnerProps, type EasingProps } from "./shared";

export interface OrbitProps extends SpinnerProps, EasingProps {}

export function Orbit(props: OrbitProps) {
  const rest = omit(props, "easing");
  return (
    <div {...spinnerRoot("orbit", rest)}>
      <div class="ld-orbit-dot" />
      <div class={`ld-orbit-track ${spinClass("orbit", props.easing)}`} />
    </div>
  );
}
