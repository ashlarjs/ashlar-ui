/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { spinnerRoot, type SpinnerProps } from "./shared";

export function Morph(props: SpinnerProps) {
  return (
    <div {...spinnerRoot("morph", props)}>
      <div class="ld-morph-shape" />
    </div>
  );
}
