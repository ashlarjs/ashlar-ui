/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { omit } from "solid-js";
import { spinnerRoot, step, type SpinnerProps } from "./shared";

export type RippleDirection = "in" | "out";

export const DEFAULT_RIPPLE_DIRECTION: RippleDirection = "out";

export interface RippleProps extends SpinnerProps {
  direction?: RippleDirection;
}

const RINGS = Array.from({ length: 3 }, (_, index) => index);

export function Ripple(props: RippleProps) {
  const rest = omit(props, "direction");
  return (
    <div {...spinnerRoot("ripple", rest)}>
      {RINGS.map((index) => (
        <div
          class={`ld-ripple-ring ld-ripple-ring-${(props.direction ?? DEFAULT_RIPPLE_DIRECTION)}`}
          style={step(index)}
        />
      ))}
    </div>
  );
}
