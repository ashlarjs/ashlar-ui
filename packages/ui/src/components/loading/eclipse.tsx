/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { spinnerRoot, step, type SpinnerProps } from "./shared";

const DOTS = [0, 1];

export function Eclipse(props: SpinnerProps) {
  return (
    <div {...spinnerRoot("eclipse", props)}>
      {DOTS.map((index) => (
        <div class="ld-eclipse-dot" style={step(index)} />
      ))}
    </div>
  );
}
