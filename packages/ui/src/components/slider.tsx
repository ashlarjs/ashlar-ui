import { Slider as KSlider, useSliderContext } from "@kobalte/core/slider";
import { For, Show, createEffect, createMemo, createSignal, onSettled, untrack } from "solid-js";
import { useControlSize, type ControlSize } from "@ashlar-ui/core/control-size";
import { cn } from "../lib/utils";
import { useField } from "./field";

export type SliderSize = "sm" | "default" | "lg";

// Keep the painted rail independent of the larger pointer target.
const sliderSizes: Record<SliderSize, { control: [string, string]; track: [string, string]; thumb: string; bar: [string, string] }> = {
  sm: { control: ["h-7 w-full", "h-full w-7 flex-col justify-center"], track: ["h-1 w-full", "h-full w-1"], thumb: "size-4", bar: ["h-4.5 w-1.5", "h-1.5 w-4.5"] },
  default: { control: ["h-8 w-full", "h-full w-8 flex-col justify-center"], track: ["h-1.5 w-full", "h-full w-1.5"], thumb: "size-5", bar: ["h-6 w-1.5", "h-1.5 w-6"] },
  lg: { control: ["h-9 w-full", "h-full w-9 flex-col justify-center"], track: ["h-2 w-full", "h-full w-2"], thumb: "size-6", bar: ["h-7 w-1.5", "h-1.5 w-7"] },
};

// `contained`: a pill 24 / 32 / 40px tall with the thumb inside it, 3px from the edge. The Kobalte track is inset by
// half the pill height (`pad`), so the thumb centre maps to the value and the thumb never leaves the pill; the pill and the
// fill reach back out by the same amount.
const containedSizes: Record<SliderSize, { track: [string, string]; thumb: string; out: [string, string] }> = {
  sm: { track: ["mx-3 h-6 flex-1", "my-3 w-6 flex-1"], thumb: "size-4.5", out: ["-mx-3", "-my-3"] },
  default: { track: ["mx-4 h-8 flex-1", "my-4 w-8 flex-1"], thumb: "size-6.5", out: ["-mx-4", "-my-4"] },
  lg: { track: ["mx-5 h-10 flex-1", "my-5 w-10 flex-1"], thumb: "size-8.5", out: ["-mx-5", "-my-5"] },
};

export type SliderProps<V extends number | number[] = number | number[]> = {
  /** A number for one thumb, an array for a range. `onChange` returns the same shape. */
  value?: V;
  defaultValue?: V;
  onChange?: (value: V) => void;
  /** Called once a drag or key press ends. */
  onChangeEnd?: (value: V) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Minimum steps between two thumbs of a range. */
  minStepsBetweenThumbs?: number;
  orientation?: "horizontal" | "vertical";
  disabled?: boolean;
  name?: string;
  /** Dots along the track: `true` = one per step, a number = that many evenly spaced. */
  ticks?: boolean | number;
  /** Floating value bubble over the thumb: on hover/drag/focus, during a drag only, or always. */
  showValue?: boolean | "drag" | "always";
  /** Formats the bubble and `aria-valuetext`. */
  formatValue?: (value: number) => string;
  /** Accessible label per thumb, e.g. for a range: `(i) => (i ? "Max" : "Min")`. */
  getThumbLabel?: (index: number) => string;
  /** Thumb and track size. An `xs` inherited from a Field maps to `sm`. */
  size?: ControlSize;
  /**
   * `contained` (the default): a thick track with the thumb inside it. `line`: a thin track under a
   * raised thumb. `default` is the old name for `line`.
   */
  variant?: "contained" | "line" | "default";
  /** On a `line` slider: a narrow grip for precise positioning, or a round knob. Contained thumbs are always round. */
  thumbShape?: "round" | "bar";
  class?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

const toArray = (v: number | number[] | undefined, min: number) => (v === undefined ? [min] : typeof v === "number" ? [v] : v);

/** Slider with a primary fill and independently sized grips. Pass an array for a range. */
export function Slider<V extends number | number[]>(props: SliderProps<V>) {
  const field = useField();
  // Kobalte calls focus() at the end of a pointer drag, which can match :focus-visible.
  const [pointerFocus, setPointerFocus] = createSignal(false);
  const inherited = useControlSize<ControlSize>(() => props.size);
  const size = (): SliderSize => (inherited() === "xs" ? "sm" : (inherited() as SliderSize));
  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const step = () => props.step ?? 1;
  // Derived, so a pending async value suspends instead of being read at mount.
  const range = () => Array.isArray(props.value ?? props.defaultValue);
  const [inner, setInner] = createSignal(() => toArray(props.defaultValue, min()));
  const values = () => (props.value !== undefined ? toArray(props.value, min()) : inner());
  const out = (v: number[]) => (range() ? v : v[0]) as V;
  // Contained unless asked otherwise.
  const variant = () => (props.variant === "default" ? "line" : (props.variant ?? "contained"));
  const contained = () => variant() === "contained";
  // A bar grip only reads against a thin line.
  const bar = () => props.thumbShape === "bar" && !contained();
  const dims = () => sliderSizes[size()];
  const box = () => containedSizes[size()];
  const axis = () => (vertical() ? 1 : 0);
  const vertical = () => props.orientation === "vertical";
  const span = () => max() - min() || 1;
  const low = () => (values().length > 1 ? Math.min(...values()) : min());
  const high = () => Math.max(...values());
  const format = (v: number) => (props.formatValue ? props.formatValue(v) : String(v));

  const ticks = createMemo(() => {
    if (!props.ticks) return [];
    const stepped = props.ticks === true;
    const count = typeof props.ticks === "number" ? Math.floor(props.ticks) : Math.floor(span() / step() + 1e-9) + 1;
    if (count < 2 || count > 101) return [];
    return Array.from({ length: count }, (_, i) => min() + (stepped ? step() * i : (span() * i) / (count - 1)));
  });

  // Ticks within a thumb's reach fade out: one just past the grip's edge would peek out as a
  // half dot. Measured, so it holds for every size, orientation, variant and thumb shape.
  // The ref sits on the wrapper: Kobalte's Track drops its own ref when given one, which breaks dragging.
  let control!: HTMLDivElement;
  const [reach, setReach] = createSignal({ len: 0, px: 0 }, { ownedWrite: true });
  onSettled(() => {
    const track = control.querySelector<HTMLElement>("[data-slot=slider-track]")!;
    const measure = () =>
      untrack(() => {
        const v = vertical();
        const grip = track.querySelector<HTMLElement>("[data-slot=slider-grip]");
        const g = grip ? (v ? grip.offsetHeight : grip.offsetWidth) : 0;
        // Half the grip, half a dot, and a 2px gap.
        setReach({ len: v ? track.clientHeight : track.clientWidth, px: g / 2 + 4 });
      });
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    measure();
    return () => observer.disconnect();
  });
  const covered = (tick: number) => {
    const { len, px } = reach();
    return len > 0 && values().some((v) => (Math.abs(tick - v) / span()) * len < px);
  };

  // Stops this far apart (px) read as a jump, so the thumb and fill glide between them. Closer ones
  // follow the pointer directly: a transition there would only lag behind it.
  const stepped = () => (step() / span()) * reach().len >= 24;
  const glide = "motion-safe:group-data-stepped/slider:transition-[left,right,top,bottom] motion-safe:group-data-stepped/slider:duration-instant motion-safe:group-data-stepped/slider:ease-ash";

  // Kobalte's Slider reads the value once, in its body. Mount it once the value is there, so a
  // pending async value suspends instead; the memo stays true after that, so it never remounts.
  const ready = createMemo(() => (values(), true));

  return (
    <Show when={ready()}>
      <KSlider
        data-slot="slider"
        data-size={size()}
        data-variant={variant()}
        data-stepped={stepped() ? "" : undefined}
        value={values()}
        onChange={(v: number[]) => {
          setInner(v);
          props.onChange?.(out(v));
        }}
        onChangeEnd={(v: number[]) => props.onChangeEnd?.(out(v))}
        minValue={min()}
        maxValue={max()}
        step={step()}
        minStepsBetweenThumbs={props.minStepsBetweenThumbs ?? 0}
        orientation={props.orientation ?? "horizontal"}
        disabled={props.disabled || field?.disabled()}
        name={props.name}
        getValueLabel={props.formatValue ? (p: { values: number[] }) => p.values.map(format).join(" – ") : undefined}
        aria-label={props["aria-label"]}
        aria-labelledby={props["aria-labelledby"] ?? field?.labelId}
        class={cn("group/slider relative touch-none select-none data-disabled:opacity-50", vertical() ? "h-full min-h-40 w-fit" : "w-full", props.class)}
      >
        <div
          ref={control}
          data-slot="slider-control"
          class={cn(
            "relative flex cursor-pointer items-center group-data-disabled/slider:cursor-not-allowed",
            contained() ? (vertical() ? "h-full flex-col" : "w-full") : dims().control[axis()],
          )}
        >
          <KSlider.Track
            data-slot="slider-track"
            onPointerDown={() => setPointerFocus(true)}
            class={cn(
              "relative rounded-full bg-foreground/15 data-disabled:pointer-events-none",
              // The pseudo-element forwards presses near the thin line to the track.
              contained() ? cn("isolate bg-transparent", box().track[axis()]) : cn(
                "before:absolute before:inset-0",
                vertical() ? "before:-inset-x-3 pointer-coarse:before:-inset-x-5 pointer-coarse:before:-inset-y-2" : "before:-inset-y-3 pointer-coarse:before:-inset-y-5 pointer-coarse:before:-inset-x-2",
                dims().track[axis()],
              ),
            )}
          >
            <Show when={contained()}>
              {/* The pill itself; inside the track so a press on its ends still moves the thumb. */}
              <span aria-hidden="true" data-slot="slider-rail" class={cn("absolute inset-0 -z-10 rounded-full bg-muted dark:bg-foreground/10", box().out[axis()])} />
            </Show>
            <KSlider.Fill
              data-slot="slider-indicator"
              class={cn(
                "pointer-events-none absolute",
                glide,
                vertical() ? "inset-x-0" : "inset-y-0",
                contained()
                  ? // Dark mode mixes the primary toward the well so the light thumb still stands out on a neutral (white) primary.
                    cn("rounded-full bg-primary dark:bg-[color-mix(in_oklab,var(--primary)_55%,var(--muted))]", box().out[axis()])
                  : "rounded-full bg-primary",
              )}
            />
            <For each={ticks()}>
              {(tick) => {
                const pct = () => ((tick - min()) / span()) * 100;
                const active = () => tick >= low() - 1e-9 && tick <= high() + 1e-9;
                return (
                  <span
                    aria-hidden="true"
                    data-slot="slider-tick"
                    data-active={active() ? "" : undefined}
                    data-covered={covered(tick) ? "" : undefined}
                    data-value={tick}
                    style={{ [vertical() ? "bottom" : "inset-inline-start"]: `${pct()}%` }}
                    class={cn(
                      "pointer-events-none absolute rounded-full transition-opacity duration-quick ease-ash data-covered:opacity-0",
                      !contained() && (tick === min() || tick === max()) && "invisible",
                      contained() ? "size-1 bg-foreground/25 data-active:bg-card/60 dark:data-active:bg-foreground/55" : "size-0.75 bg-foreground/40 data-active:bg-primary-foreground/80",
                      vertical() ? "left-1/2 -translate-x-1/2 translate-y-1/2" : "top-1/2 -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2",
                    )}
                  />
                );
              }}
            </For>
            {/* By position, not by value: keyed by value, every move rebuilt the thumb and Kobalte lost the drag. */}
            <For each={values()} keyed={false}>
              {(_, index) => {
                const { state } = useSliderContext();
                let grip!: HTMLSpanElement;
                // Give discrete stops a short recoil without delaying the actual pointer position.
                let last = values()[index];
                createEffect(() => values()[index], (value) => {
                  const changed = last !== value;
                  last = value;
                  if (!changed || !props.ticks || step() / span() < 0.04 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
                  const recoil = vertical() ? "scale(1.16, .88)" : "scale(.88, 1.16)";
                  const a = grip.animate([{ transform: recoil }, { transform: "scale(.98)" }, { transform: "none" }], {
                    duration: 240, easing: "cubic-bezier(.22, 1, .36, 1)",
                  });
                  return () => a.cancel();
                });
                const label = () => props.getThumbLabel?.(index);
                const text = () => format(values()[index] ?? min());
                return (
                  <KSlider.Thumb
                    data-slot="slider-thumb"
                    onPointerDown={() => setPointerFocus(true)}
                    onKeyDown={() => setPointerFocus(false)}
                    onBlur={() => setPointerFocus(false)}
                    data-pointer-focus={pointerFocus() ? "" : undefined}
                    data-dragging={state.isThumbDragging(index) ? "" : undefined}
                    data-shape={bar() ? "bar" : "round"}
                    aria-label={label() ?? props["aria-label"]}
                    aria-labelledby={label() ? undefined : props["aria-labelledby"] ?? field?.labelId}
                    aria-valuemin={state.getThumbMinValue(index)}
                    aria-valuemax={state.getThumbMaxValue(index)}
                    aria-valuetext={props.formatValue ? text() : state.getThumbValueLabel(index)}
                    class={cn(
                      "group/thumb grid cursor-grab place-items-center rounded-full outline-none focus-visible:z-10 data-dragging:z-10 data-dragging:cursor-grabbing data-disabled:pointer-events-none",
                      glide,
                      vertical() ? "left-1/2 -translate-x-1/2" : "top-1/2 -translate-y-1/2",
                      // On touch, let the full rail own single-value drags. Browser hit correction
                      // otherwise redirects nearby taps onto the grip and discards the new value.
                      !range() && !contained() && "pointer-coarse:pointer-events-none",
                      contained() ? box().thumb : vertical() ? "size-7 pointer-coarse:w-11" : "size-7 pointer-coarse:h-11",
                    )}
                  >
                    <KSlider.Input aria-hidden="true" />
                    <span
                      aria-hidden="true"
                      ref={grip}
                      data-slot="slider-grip"
                      class={cn(
                        "pointer-events-none rounded-full",
                        "motion-safe:transition-transform motion-safe:duration-quick motion-safe:ease-ash motion-safe:group-hover/thumb:scale-105",
                        bar()
                          ? cn("bg-foreground shadow-[0_0_0_2.5px_var(--background)] [--focus-border-solid:var(--background)] group-[:focus-visible:not([data-pointer-focus])]/thumb:focus-border-solid", dims().bar[axis()],
                            vertical() ? "motion-safe:group-data-dragging/thumb:scale-x-125" : "motion-safe:group-data-dragging/thumb:scale-y-125")
                          : cn("bg-card shadow-surface dark:bg-foreground dark:[--focus-border:var(--background)] group-[:focus-visible:not([data-pointer-focus])]/thumb:focus-border", contained() ? "size-full motion-safe:group-data-dragging/thumb:scale-90" : cn(dims().thumb, "motion-safe:group-data-dragging/thumb:scale-115")),
                      )}
                    />
                    <Show when={props.showValue}>
                      <span
                        data-slot="slider-value"
                        aria-hidden="true"
                        class={cn(
                          "pointer-events-none absolute rounded-full bg-foreground px-2.5 py-1 text-ui-sm font-medium whitespace-nowrap text-background tabular-nums",
                          "transition-[opacity,transform] duration-quick ease-ash motion-reduce:transition-none",
                          vertical() ? "top-1/2 left-full ml-2 origin-left -translate-y-1/2" : "bottom-full left-1/2 mb-2 origin-bottom -translate-x-1/2",
                          props.showValue !== "always" && [
                            "opacity-0 group-data-dragging/thumb:opacity-100 motion-safe:transform-[scale(.75)] motion-safe:group-data-dragging/thumb:transform-none",
                            props.showValue === true && [
                              "group-hover/thumb:opacity-100 group-[:focus-visible:not([data-pointer-focus])]/thumb:opacity-100",
                              "motion-safe:group-hover/thumb:transform-none motion-safe:group-[:focus-visible:not([data-pointer-focus])]/thumb:transform-none",
                            ],
                          ],
                        )}
                      >
                        {text()}
                      </span>
                    </Show>
                  </KSlider.Thumb>
                );
              }}
            </For>
          </KSlider.Track>
        </div>
      </KSlider>
    </Show>
  );
}

/** Single native thumb for continuous values, including unsnapped timeline durations. */
export function ContinuousSlider(props: {
  value: number;
  min: number;
  max: number;
  step: number | "any";
  "aria-label": string;
  class?: string;
  onChange: (value: number) => void;
}) {
  const fill = () =>
    100 * Math.min(1, Math.max(0, (props.value - props.min) / (props.max - props.min || 1)));
  return (
    <input
      type="range"
      data-slot="continuous-slider"
      aria-label={props["aria-label"]}
      min={props.min}
      max={props.max}
      step={props.step}
      value={props.value}
      onInput={(e) => props.onChange(e.currentTarget.valueAsNumber)}
      class={cn(
        "block h-6 w-full cursor-pointer appearance-none rounded-md bg-transparent outline-none focus-key:focus-border [--direction:to_right] rtl:[--direction:to_left] [&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-(image:--track) [&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-(image:--track) [&::-webkit-slider-thumb]:-mt-1 [&::-webkit-slider-thumb]:size-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-card [&::-webkit-slider-thumb]:shadow-raised [&::-moz-range-thumb]:size-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-card [&::-moz-range-thumb]:shadow-raised forced-colors:appearance-auto",
        props.class,
      )}
      style={{
        "--track": `linear-gradient(var(--direction), var(--foreground) ${fill()}%, var(--muted) ${fill()}%)`,
      }}
    />
  );
}
