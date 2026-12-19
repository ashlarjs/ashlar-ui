import { Rating as KRating } from "@kobalte/core/rating";
import { ToggleGroup as KToggleGroup } from "@kobalte/core/toggle-group";
import { For, Show, createSignal, untrack } from "solid-js";
import { StarIcon, ThumbsDownIcon, ThumbsUpIcon } from "../icons";
import { cn } from "../lib/utils";
import { useField } from "./field";
import { WithTooltip } from "./tooltip";
import { useLabels } from "./locale-provider";
import type { UiMessages } from "./locale-provider";

/*
 * Rating: stars from 1 to `max`, or thumbs up and down. Read-only stars show an average to the
 * nearest half as one image ("4.5 out of 5"), so a list of averages isn't a list of buttons.
 */

type Size = "sm" | "default" | "lg";
const starSize: Record<Size, string> = { sm: "size-4", default: "size-5", lg: "size-6.5" };
const thumbSize: Record<Size, string> = { sm: "size-7 [&_svg]:size-3.5", default: "size-8 [&_svg]:size-4", lg: "size-9 [&_svg]:size-4.5" };

type Common = {
  size?: Size;
  disabled?: boolean;
  /** Pressing the chosen one again, or Delete, clears it. Default true. */
  allowClear?: boolean;
  name?: string;
  class?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

export type RatingStarsProps = Common & {
  variant?: "stars";
  /** 1 to max, or null for none. Read-only it may be a fraction, shown to the nearest half. */
  value?: number | null;
  defaultValue?: number | null;
  onChange?: (value: number | null) => void;
  max?: number;
  readOnly?: boolean;
  /** How a star and a read-only value are read out. Default "3 out of 5". */
  getValueLabel?: (value: number, max: number) => string;
};

export type RatingThumbsProps = Common & {
  variant: "thumbs";
  value?: "up" | "down" | null;
  defaultValue?: "up" | "down" | null;
  onChange?: (value: "up" | "down" | null) => void;
  /** Names and tooltips of the buttons. */
  labels?: Partial<UiMessages["rating"]>;
};

export type RatingProps = RatingStarsProps | RatingThumbsProps;

export function Rating(props: RatingProps) {
  return props.variant === "thumbs" ? <Thumbs {...props} /> : <Stars {...(props as RatingStarsProps)} />;
}

const filled = "[&_path]:fill-current";

function Stars(props: RatingStarsProps) {
  const labels = useLabels("rating");
  const field = useField();
  const max = () => Math.min(50, Math.max(1, props.max ?? 5));
  const label = (v: number) => (props.getValueLabel ? props.getValueLabel(v, max()) : labels().valueOf(v, max()));
  const [inner, setInner] = createSignal<number | null>(() => props.value ?? props.defaultValue ?? null);
  const value = () => (props.value !== undefined ? props.value : inner());
  const set = (v: number | null) => {
    setInner(v);
    props.onChange?.(v);
  };
  const size = () => props.size ?? "default";

  // Read-only: one picture, halves drawn by clipping a filled star over an empty one.
  if (untrack(() => props.readOnly)) {
    const shown = () => Math.round((value() ?? 0) * 2) / 2;
    return (
      <div
        role="img"
        data-slot="rating"
        aria-label={value() == null ? labels().noRating : label(shown())}
        class={cn("inline-flex flex-wrap items-center gap-0.5", props.class)}
      >
        <For each={Array.from({ length: max() }, (_, i) => i)}>
          {(i) => {
            const fill = () => Math.min(1, Math.max(0, shown() - i));
            return (
              <span aria-hidden="true" class={cn("relative inline-flex", starSize[size()])}>
                <StarIcon class="size-full text-foreground/20" />
                <span class="absolute inset-0 overflow-hidden text-warning" style={{ width: `${fill() * 100}%` }}>
                  <StarIcon class={cn(starSize[size()], filled)} />
                </span>
              </span>
            );
          }}
        </For>
      </div>
    );
  }

  return (
    <KRating
      data-slot="rating"
      value={value() ?? 0}
      onChange={(v: number) => set(v > 0 ? v : null)}
      name={props.name}
      disabled={props.disabled || field?.disabled()}
      aria-label={props["aria-label"] ?? (props["aria-labelledby"] || field ? undefined : labels().rating)}
      aria-labelledby={props["aria-labelledby"] ?? field?.labelId}
      class={cn("group/rating inline-flex", props.class)}
    >
      <KRating.Control class="inline-flex flex-wrap items-center">
        <For each={Array.from({ length: max() }, (_, i) => i)}>
          {(i) => (
            <KRating.Item
              aria-label={label(i + 1)}
              onClick={() => {
                // The primitive ignores a click on the chosen star; clear once it has run.
                if (props.allowClear !== false && value() === i + 1) queueMicrotask(() => set(null));
              }}
              onKeyDown={(e: KeyboardEvent) => {
                if (props.allowClear !== false && (e.key === "Delete" || e.key === "Backspace")) {
                  e.preventDefault();
                  set(null);
                }
              }}
              class="cursor-pointer rounded-sm p-0.5 outline-none focus-key:focus-border data-disabled:cursor-not-allowed data-disabled:opacity-50"
            >
              <KRating.ItemControl class="inline-flex">
                {(state) => (
                  <StarIcon
                    class={cn(
                      starSize[size()],
                      "transition-[color,scale] duration-instant",
                      state.highlighted() ? cn("text-warning", filled) : "text-foreground/25 group-hover/rating:text-foreground/35",
                      state.highlighted() && i + 1 === value() && "animate-pop",
                    )}
                  />
                )}
              </KRating.ItemControl>
            </KRating.Item>
          )}
        </For>
      </KRating.Control>
      <KRating.HiddenInput />
    </KRating>
  );
}

function Thumbs(props: RatingThumbsProps) {
  const labels = useLabels("rating", () => props.labels);
  const field = useField();
  const [inner, setInner] = createSignal<"up" | "down" | null>(() => props.value ?? props.defaultValue ?? null);
  const value = () => (props.value !== undefined ? props.value : inner());
  const size = () => props.size ?? "default";
  const item = (v: "up" | "down") => (
    <KToggleGroup.Item
      as={WithTooltip}
      value={v}
      aria-label={v === "up" ? labels().up : labels().down}
      tip={v === "up" ? labels().up : labels().down}
      class={cn(
        "inline-flex cursor-pointer items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors duration-instant hover:bg-accent hover:text-foreground active:bg-fill-strong focus-key:focus-border data-disabled:pointer-events-none data-disabled:opacity-50 data-pressed:bg-secondary data-pressed:text-foreground",
        thumbSize[size()],
      )}
    >
      {v === "up" ? <ThumbsUpIcon class="in-data-pressed:animate-pop" /> : <ThumbsDownIcon class="in-data-pressed:animate-pop" />}
    </KToggleGroup.Item>
  );
  return (
    <>
      <KToggleGroup
        data-slot="rating"
        data-variant="thumbs"
        value={value()}
        onChange={(v: string | null) => {
          const next = (v as "up" | "down" | null) ?? null;
          if (next === null && props.allowClear === false) return;
          setInner(next);
          props.onChange?.(next);
        }}
        disabled={props.disabled || field?.disabled()}
        aria-label={props["aria-label"] ?? (props["aria-labelledby"] ? undefined : labels().rateResponse)}
        aria-labelledby={props["aria-labelledby"]}
        class={cn("inline-flex items-center gap-0.5", props.class)}
      >
        {item("up")}
        {item("down")}
      </KToggleGroup>
      <Show when={props.name}>
        <input type="hidden" name={props.name} value={value() ?? ""} />
      </Show>
    </>
  );
}
