import { RadioGroup as KRadioGroup } from "@kobalte/core/radio-group";
import type { JSX } from "@solidjs/web";
import { For, Show, createUniqueId } from "solid-js";
import { cn } from "../lib/utils";

/**
 * Pick one colour from a fixed palette (text colour, highlight, tag colour).
 * A radio group: arrow keys move between swatches, the selected one gets a
 * concentric ring. `variant="letter"` shows an "A" in each colour (text colour
 * menus); `dot` shows the colour itself. A swatch without `color` is the
 * "none / default" choice and is drawn with a diagonal slash.
 */
export type Swatch = {
  value: string;
  label: string;
  /** Any CSS colour, preferably a token (`var(--chart-1)`). Omit for "none". */
  color?: string;
};

export type SwatchPickerProps = {
  swatches: Swatch[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  variant?: "dot" | "letter";
  /** Optional visible label above the swatches. */
  label?: JSX.Element;
  disabled?: boolean;
  name?: string;
  class?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

export function SwatchPicker(props: SwatchPickerProps) {
  const labelId = createUniqueId();
  const variant = () => props.variant ?? "dot";
  return (
    <div data-slot="swatch-picker" class={cn("flex flex-col gap-1", props.class)}>
      <Show when={props.label}>
        <div id={labelId} class="px-0.5 text-ui-xs font-medium text-muted-foreground">
          {props.label}
        </div>
      </Show>
      <KRadioGroup
        value={props.value}
        defaultValue={props.defaultValue}
        onChange={props.onChange}
        disabled={props.disabled}
        name={props.name}
        orientation="horizontal"
        aria-label={props["aria-label"]}
        aria-labelledby={props["aria-labelledby"] ?? (props.label ? labelId : undefined)}
        class="-m-0.75 flex flex-wrap gap-0.5"
      >
        <For each={props.swatches}>
          {(s) => (
            <KRadioGroup.Item value={s.value} class="group/swatch" title={s.label}>
              <KRadioGroup.ItemInput class="peer" aria-label={s.label} />
              <KRadioGroup.ItemControl
                data-slot="swatch-picker-item"
                class={cn(
                  "inline-flex size-6 cursor-pointer items-center justify-center outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-ring data-disabled:cursor-not-allowed data-disabled:opacity-64",
                  variant() === "letter" ? "frame-lg frame-inset-0.5" : "rounded-full",
                )}
              >
                <Show
                  when={variant() === "letter"}
                  fallback={
                    <span
                      aria-hidden="true"
                      class={cn(
                        "relative size-4.5 overflow-hidden rounded-full shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--foreground)_12%,transparent)] transition-[scale,box-shadow] duration-quick ease-ash group-hover/swatch:scale-110 motion-reduce:transition-none",
                        "group-data-checked/swatch:scale-100 group-data-checked/swatch:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--foreground)_12%,transparent),0_0_0_1.5px_var(--popover),0_0_0_3px_var(--foreground)]",
                        !s.color && "bg-background",
                      )}
                      style={s.color ? { background: s.color } : undefined}
                    >
                      <Show when={!s.color}>
                        <span class="absolute top-1/2 left-1/2 h-px w-5 -translate-1/2 -rotate-45 bg-destructive" />
                      </Show>
                    </span>
                  }
                >
                  <span
                    aria-hidden="true"
                    class={cn(
                      "flex size-5 items-center justify-center rounded-inner text-ui font-semibold shadow-[inset_0_0_0_1px_var(--border)] transition-[box-shadow,background-color] duration-instant group-hover/swatch:bg-secondary",
                      "group-data-checked/swatch:shadow-[inset_0_0_0_1px_var(--border),0_0_0_1.5px_var(--popover),0_0_0_3px_var(--foreground)]",
                      !s.color && "text-foreground",
                    )}
                    style={s.color ? { color: s.color } : undefined}
                  >
                    A
                  </span>
                </Show>
              </KRadioGroup.ItemControl>
            </KRadioGroup.Item>
          )}
        </For>
      </KRadioGroup>
    </div>
  );
}
