/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { omit } from "solid-js";
import { spinnerRoot, step, spinClass, cssVars, type SpinnerProps, type EasingProps, SIZE } from "./shared";

export interface AtomProps extends SpinnerProps, EasingProps {}

const ORBITS = Array.from({ length: 3 }, (_, index) => index);

const TILT = 180 / ORBITS.length;

const STROKE = `calc(${SIZE} * 0.055)`;

const INNER_STROKE = `calc(${SIZE} * 0.045)`;

export function Atom(props: AtomProps) {
  const rest = omit(props, "easing");
  return (
    <div {...spinnerRoot("atom", rest)}>
      <div class="ld-atom-shell" />
      {ORBITS.map((index) => (
        <div
          class="ld-atom-orbit"
          style={cssVars({ "--ld-atom-tilt": `${index * TILT}deg` })}
        >
          <div class={spinClass("atom", props.easing)} style={step(index)}>
            <div class="ld-atom-ring" />
          </div>
        </div>
      ))}
    </div>
  );
}
