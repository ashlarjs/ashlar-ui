/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { spinnerRoot, step, type SpinnerProps } from "./shared";

const RING = [0, 1, 2, 7, null, 3, 6, 5, 4];

const PLACES = RING.filter((place) => place !== null).length;

export function Swirl(props: SpinnerProps) {
  return (
    <div {...spinnerRoot("swirl", props)}>
      {RING.map((place, index) =>
        place === null ? (
          <div />
        ) : (
          <div class="ld-swirl-cell" style={step(place)} />
        )
      )}
    </div>
  );
}
