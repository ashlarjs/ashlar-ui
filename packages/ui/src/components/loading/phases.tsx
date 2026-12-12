/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { createUniqueId } from "solid-js";
import { spinnerRoot, type SpinnerProps } from "./shared";

const RADIUS = 10;

const BLEED = 0.25;

const CLEAR = 2 * (RADIUS + BLEED);

export function Phases(props: SpinnerProps) {
  const shade = createUniqueId();

  return (
    <svg
      {...spinnerRoot("phases", props)}
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <defs>
        <mask id={shade}>
          <circle cx="12" cy="12" fill="white" r={RADIUS} />
          <circle
            class="ld-phases-shade"
            cx="12"
            cy="12"
            fill="black"
            r={RADIUS + BLEED}
          />
        </mask>
      </defs>
      <circle cx="12" cy="12" opacity="0.2" r={RADIUS} />
      <circle cx="12" cy="12" mask={`url(#${shade})`} r={RADIUS} />
    </svg>
  );
}
