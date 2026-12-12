import { Slider as KSlider } from "@kobalte/core/slider";
import { For, Show, createMemo, createSignal, onSettled, untrack } from "solid-js";
import { cn } from "../lib/utils";
import { useField } from "./field";

/*
 * Inline slider: a raised fill grows inside an inset well, with the label and the value printed
 * on the track itself. The thumb is one slim bar that fades while it passes over the text, and
 * ten stop markers hide where they would sit under it or the text.
 */

/** Inner-box x of the thumb at min and max, in px; the fill is the thumb plus this. */
const EDGE = 6;
/** Inner-box x where the label and readout start. */
const TEXT = 16;
const STOPS = 10;

export type RangeSliderInlineProps = {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** Called once a drag or key press ends, with the settled value. */
  onChangeEnd?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Short label drawn inside the start of the well. Also the slider's accessible name. */
  label: string;
  /** Formats the readout and the announced value. */
  formatValue?: (value: number) => string;
  /** Paint the ten evenly spaced stops. Default true. */
  showStops?: boolean;
  /** On release, settle onto the nearest stop. */
  snapToStops?: boolean;
  disabled?: boolean;
  name?: string;
  class?: string;
};

function snap(v: number, min: number, max: number, step: number) {
  const s = step > 0 ? step : 1;
  const n = Math.round((v - min) / s) * s + min;
  return Number(Math.min(max, Math.max(min, n)).toFixed(6));
}

export function RangeSliderInline(props: RangeSliderInlineProps) {
  const field = useField();
  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const step = () => props.step ?? 1;
  const format = (v: number) => (props.formatValue ? props.formatValue(v) : String(v));
  const [inner, setInner] = createSignal(untrack(() => props.defaultValue ?? props.min ?? 0));
  const current = () => props.value ?? inner();
  const span = () => max() - min() || 1;
  const p = () => Math.min(1, Math.max(0, (current() - min()) / span()));
  const [dragging, setDragging] = createSignal(false);

  let box!: HTMLDivElement;
  let labelEl!: HTMLSpanElement;
  let readoutEl!: HTMLSpanElement;
  const [geo, setGeo] = createSignal({ width: 0, label: 0, readout: 0 });
  onSettled(() => {
    const measure = () => setGeo({ width: box.clientWidth, label: labelEl.offsetWidth, readout: readoutEl.offsetWidth });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    ro.observe(labelEl);
    ro.observe(readoutEl);
    return () => ro.disconnect();
  });

  const usable = () => Math.max(0, geo().width - EDGE * 2);
  const thumbX = () => EDGE + p() * usable();
  const labelZone = (): [number, number] => [TEXT - 4, TEXT + geo().label + 4];
  const readoutZone = (): [number, number] => [geo().width - TEXT - geo().readout - 4, geo().width - TEXT + 4];
  const inZone = (x: number, [a, b]: [number, number], pad = 0) => geo().width > 0 && x >= a - pad && x <= b + pad;
  const parted = () => inZone(thumbX(), labelZone()) || inZone(thumbX(), readoutZone());
  const stops = createMemo(() => Array.from({ length: STOPS }, (_, i) => snap(min() + (span() * i) / (STOPS - 1), min(), max(), step())));

  const set = (v: number) => {
    setInner(v);
    props.onChange?.(v);
  };

  return (
    <KSlider
      data-slot="range-slider-inline"
      data-dragging={dragging() ? "" : undefined}
      value={[current()]}
      minValue={min()}
      maxValue={max()}
      step={step()}
      orientation="horizontal"
      disabled={props.disabled || field?.disabled()}
      name={props.name}
      getValueLabel={(v: { values: number[] }) => format(v.values[0] ?? 0)}
      onChange={(v: number[]) => {
        setDragging(true);
        set(v[0] ?? min());
      }}
      onChangeEnd={(v: number[]) => {
        setDragging(false);
        let settled = v[0] ?? min();
        if (props.snapToStops) {
          const nearest = stops().reduce((a, b) => (Math.abs(b - settled) < Math.abs(a - settled) ? b : a));
          if (nearest !== settled) set((settled = nearest));
        }
        props.onChangeEnd?.(settled);
      }}
      class={cn("group/ris relative w-full touch-none select-none data-disabled:opacity-50", props.class)}
    >
      <div
        data-slot="range-slider-inline-control"
        class="relative flex h-11 w-full cursor-pointer items-center frame-2xl frame-inset-1 bg-muted px-2.5 shadow-well outline-none has-focus-visible:ring-2 has-focus-visible:ring-ring group-data-disabled/ris:cursor-not-allowed"
      >
        {/* Fill, stops and text share the same 4px-inset box. */}
        <div ref={box} aria-hidden="true" class="pointer-events-none absolute inset-1">
          <div
            data-slot="range-slider-inline-fill"
            style={{ width: `calc(${EDGE * 2}px + ${p()} * (100% - ${EDGE * 2}px))` }}
            class="absolute inset-y-0 start-0 rounded-inner bg-card shadow-raised transition-[width] duration-calm ease-ash group-data-dragging/ris:transition-none motion-reduce:transition-none"
          />
          <Show when={props.showStops !== false}>
            <For each={stops()}>
              {(stop, i) => {
                const x = () => EDGE + (i() / (STOPS - 1)) * usable();
                const hidden = () => inZone(x(), [0, labelZone()[1]], 3) || inZone(x(), [readoutZone()[0], geo().width], 3) || Math.abs(x() - thumbX()) < 7;
                return (
                  <span
                    data-slot="range-slider-inline-stop"
                    style={{ "inset-inline-start": `calc(${EDGE}px + ${i() / (STOPS - 1)} * (100% - ${EDGE * 2}px))` }}
                    class={cn(
                      "absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-quick rtl:translate-x-1/2",
                      stop <= current() ? "bg-foreground/25" : "bg-foreground/20",
                      hidden() ? "opacity-0" : "opacity-100",
                    )}
                  />
                );
              }}
            </For>
          </Show>
          <div class="absolute inset-0 flex items-center justify-between px-4 text-ui font-medium">
            <span ref={labelEl} class="truncate text-foreground">
              {props.label}
            </span>
            <span ref={readoutEl} class="text-muted-foreground tabular-nums group-data-dragging/ris:text-foreground">
              {format(current())}
            </span>
          </div>
        </div>
        <KSlider.Track data-slot="range-slider-inline-track" class="relative h-full w-full">
          <KSlider.Thumb
            data-slot="range-slider-inline-thumb"
            aria-label={props.label}
            data-parted={parted() ? "" : undefined}
            class="group/thumb top-1/2 h-7 w-3 -translate-y-1/2 outline-none"
          >
            <KSlider.Input />
            {/* One grey bar; it fades while it crosses the label or the readout. */}
            <span
              aria-hidden="true"
              class={cn(
                "absolute top-1/2 left-1/2 h-5 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-muted-foreground/40 group-hover/ris:bg-muted-foreground/60 group-data-dragging/ris:bg-muted-foreground/70",
                "transition-[opacity,scale,background-color] duration-quick ease-ash motion-reduce:transition-none",
                "group-data-parted/thumb:scale-y-50 group-data-parted/thumb:opacity-0",
              )}
            />
          </KSlider.Thumb>
        </KSlider.Track>
      </div>
    </KSlider>
  );
}
