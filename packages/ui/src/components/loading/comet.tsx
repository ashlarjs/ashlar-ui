/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { omit } from "solid-js";
import { spinnerRoot, spinClass, type SpinnerProps, type EasingProps } from "./shared";

export interface CometProps extends SpinnerProps, EasingProps {}

export function Comet(props: CometProps) {
  const rest = omit(props, "easing");
  return (
    <div {...spinnerRoot("comet", rest)}>
      <div class={spinClass("comet", props.easing)}>
        <div class="ld-comet-tail" />
        <div class="ld-comet-head" />
      </div>
    </div>
  );
}
