/* Generated from loading.dev (MIT). See THIRD_PARTY_NOTICES.md. */
import { omit } from "solid-js";
import { spinnerRoot, step, type SpinnerProps } from "./shared";

export type WaveOrigin = "bottom" | "center";

export const DEFAULT_WAVE_ORIGIN: WaveOrigin = "center";

export interface WaveProps extends SpinnerProps {
  origin?: WaveOrigin;
}

const BARS = Array.from({ length: 5 }, (_, index) => index);

export function Wave(props: WaveProps) {
  const rest = omit(props, "origin");
  return (
    <div {...spinnerRoot("wave", rest)}>
      {BARS.map((index) => (
        <div
          class={`ld-wave-bar ld-wave-bar-${(props.origin ?? DEFAULT_WAVE_ORIGIN)}`}
          style={step(index)}
        />
      ))}
    </div>
  );
}
