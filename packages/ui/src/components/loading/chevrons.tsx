/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { spinnerRoot, step, linecap, type SpinnerProps } from "./shared";

const CHEVRONS = [3.5, 9, 14.5];

export function Chevrons(props: SpinnerProps) {
  return (
    <svg
      {...spinnerRoot("chevrons", props)}
      fill="none"
      stroke="currentColor"
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke-width="2.5"
      viewBox="0 0 24 24"
    >
      {CHEVRONS.map((x, index) => (
        <path
          class="ld-chevrons-chevron"
          d={`M${x} 6.5l5.5 5.5-5.5 5.5`}
          style={step(index)}
        />
      ))}
    </svg>
  );
}
