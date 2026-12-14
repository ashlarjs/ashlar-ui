import { spinnerRoot, step, type SpinnerProps } from "./shared";

const DOTS = [0, 1, 2];

/** Three dots pulsing inside a soft pill, for chat and typing states. */
export function Typing(props: SpinnerProps) {
  return (
    <div {...spinnerRoot("typing", props)}>
      {DOTS.map((dot) => (
        <div class="ld-typing-dot" style={step(dot)} />
      ))}
    </div>
  );
}
