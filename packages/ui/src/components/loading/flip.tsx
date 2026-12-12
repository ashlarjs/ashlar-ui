/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { spinnerRoot, type SpinnerProps } from "./shared";

export function Flip(props: SpinnerProps) {
  return (
    <div {...spinnerRoot("flip", props)}>
      <div class="ld-flip-face" />
    </div>
  );
}
