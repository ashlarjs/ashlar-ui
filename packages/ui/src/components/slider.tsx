import { Slider as KSlider } from "@kobalte/core/slider";
import { For, Show, createMemo, createSignal, untrack } from "solid-js";
import { useControlSize, type ControlSize } from "@ashlar-ui/core/control-size";
import { cn } from "../lib/utils";
import { useField } from "./field";

export type SliderSize = "sm" | "default" | "lg";

// Thumb 16 / 20 / 24px on a 6 / 8 / 10px track.
const sliderSizes: Record<SliderSize, { control: [string, string]; track: [string, string]; thumb: string }> = {
  sm: { control: ["h-4 w-full", "h-full w-4 flex-col justify-center"], track: ["h-1.5 w-full", "h-full w-1.5"], thumb: "size-4" },
  default: { control: ["h-5 w-full", "h-full w-5 flex-col justify-center"], track: ["h-2 w-full", "h-full w-2"], thumb: "size-5" },
  lg: { control: ["h-6 w-full", "h-full w-6 flex-col justify-center"], track: ["h-2.5 w-full", "h-full w-2.5"], thumb: "size-6" },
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
  /** Floating value bubble over the thumb: on hover/drag/focus, or always. */
  showValue?: boolean | "always";
  /** Formats the bubble and `aria-valuetext`. */
  formatValue?: (value: number) => string;
  /** Accessible label per thumb, e.g. for a range: `(i) => (i ? "Max" : "Min")`. */
  getThumbLabel?: (index: number) => string;
  /** Thumb and track size. An `xs` inherited from a Field maps to `sm`. */
  size?: ControlSize;
  /** `default`: a thin track under a raised thumb. `contained`: a thick track with the thumb inside it. */
  variant?: "default" | "contained";
  class?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

const toArray = (v: number | number[] | undefined, min: number) => (v === undefined ? [min] : typeof v === "number" ? [v] : v);

/** Slider with an inset well track, a primary fill and a raised thumb. Pass an array for a range. */
export function Slider<V extends number | number[]>(props: SliderProps<V>) {
  const field = useField();
  const inherited = useControlSize<ControlSize>(() => props.size);
  const size = (): SliderSize => (inherited() === "xs" ? "sm" : (inherited() as SliderSize));
  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const step = () => props.step ?? 1;
  const range = untrack(() => Array.isArray(props.value ?? props.defaultValue));
  const [inner, setInner] = createSignal(untrack(() => toArray(props.defaultValue, min())));
  const values = () => (props.value !== undefined ? toArray(props.value, min()) : inner());
  const out = (v: number[]) => (range ? v : v[0]) as V;
  const contained = () => props.variant === "contained";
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
    const count = typeof props.ticks === "number" ? props.ticks : Math.floor(span() / step()) + 1;
    if (count < 2 || count > 101) return [];
    return Array.from({ length: count }, (_, i) => min() + (span() * i) / (count - 1));
  });

  return (
    <KSlider
      data-slot="slider"
      data-size={size()}
      data-variant={props.variant ?? "default"}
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
        data-slot="slider-control"
        class={cn(
          "relative flex cursor-pointer items-center group-data-disabled/slider:cursor-not-allowed",
          contained() ? (vertical() ? "h-full flex-col" : "w-full") : dims().control[axis()],
        )}
      >
        <KSlider.Track
          data-slot="slider-track"
          class={cn("relative", contained() ? cn("isolate", box().track[axis()]) : cn("rounded-control-sm bg-muted shadow-well", dims().track[axis()]))}
        >
          <Show when={contained()}>
            {/* The pill itself; inside the track so a press on its ends still moves the thumb. */}
            <span aria-hidden="true" data-slot="slider-rail" class={cn("absolute inset-0 -z-10 rounded-full bg-muted dark:bg-foreground/10", box().out[axis()])} />
          </Show>
          <KSlider.Fill
            data-slot="slider-indicator"
            class={cn(
              "absolute",
              vertical() ? "inset-x-0" : "inset-y-0",
              contained()
                ? // Dark mode mixes the primary toward the well so the light thumb still stands out on a neutral (white) primary.
                  cn("rounded-full bg-primary dark:bg-[color-mix(in_oklab,var(--primary)_55%,var(--muted))]", box().out[axis()])
                : "rounded-control-sm bg-primary",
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
                  style={{ [vertical() ? "bottom" : "inset-inline-start"]: `${pct()}%` }}
                  class={cn(
                    "pointer-events-none absolute rounded-full transition-colors duration-instant",
                    contained() ? "size-1 bg-foreground/25 data-active:bg-card/60 dark:data-active:bg-foreground/55" : "size-1 bg-foreground/20 data-active:bg-primary-foreground/70",
                    vertical() ? "left-1/2 -translate-x-1/2 translate-y-1/2" : "top-1/2 -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2",
                  )}
                />
              );
            }}
          </For>
          {/* By position, not by value: keyed by value, every move rebuilt the thumb and Kobalte lost the drag. */}
          <For each={values()} keyed={false}>
            {(_, index) => (
              <KSlider.Thumb
                data-slot="slider-thumb"
                aria-label={props.getThumbLabel?.(index)}
                class={cn(
                  // The primitive centres the thumb along the track; this centres it across.
                  "group/thumb block rounded-full outline-none",
                  contained() ? "bg-card shadow-surface dark:bg-foreground" : "bg-card shadow-raised",
                  vertical() ? "left-1/2 -translate-x-1/2" : "top-1/2 -translate-y-1/2",
                  contained() ? box().thumb : dims().thumb,
                  "transition-[box-shadow,scale] duration-instant ease-ash hover:scale-105 active:scale-110 has-focus-visible:ring-2 has-focus-visible:ring-ring motion-reduce:transition-none motion-reduce:scale-100",
                )}
              >
                <KSlider.Input />
                <Show when={props.showValue}>
                  <span
                    data-slot="slider-value"
                    aria-hidden="true"
                    class={cn(
                      "pointer-events-none absolute rounded-md bg-popover px-2 py-0.5 text-ui-sm font-medium whitespace-nowrap text-popover-foreground tabular-nums shadow-surface",
                      "transition-[opacity,scale] duration-standard ease-ash motion-reduce:transition-none",
                      vertical() ? "top-1/2 left-full ml-2 origin-left -translate-y-1/2" : "bottom-full left-1/2 mb-2 origin-bottom -translate-x-1/2",
                      props.showValue === "always"
                        ? "opacity-100"
                        : "scale-75 opacity-0 group-hover/thumb:scale-100 group-hover/thumb:opacity-100 group-has-focus-visible/thumb:scale-100 group-has-focus-visible/thumb:opacity-100 group-active/thumb:scale-100 group-active/thumb:opacity-100",
                    )}
                  >
                    {format(values()[index] ?? 0)}
                  </span>
                </Show>
              </KSlider.Thumb>
            )}
          </For>
        </KSlider.Track>
      </div>
    </KSlider>
  );
}
