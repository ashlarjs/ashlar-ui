import { NumberField as KNumberField } from "@kobalte/core/number-field";
import type { JSX } from "@solidjs/web";
import { For, Show, createMemo, createSignal, untrack } from "solid-js";
import { MinusIcon, PlusIcon } from "../icons";
import { cn } from "../lib/utils";
import { useField } from "./field";
import { useFormatLocale, useLabels } from "./locale-provider";
import type { UiMessages } from "./locale-provider";

export type StepperProps = {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Number format, e.g. `{ style: "currency", currency: "USD" }`. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  /** Text after the number, e.g. "guests". Visual only. */
  unit?: JSX.Element;
  size?: "sm" | "default";
  disabled?: boolean;
  name?: string;
  class?: string;
  /** Accessible label for the value input. */
  "aria-label"?: string;
  /** Accessible names of the buttons. */
  labels?: Partial<UiMessages["stepper"]>;
};

const stepButton = (sm: boolean) =>
  cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-inner bg-transparent text-muted-foreground outline-none select-none",
    "transition-[background-color,color,opacity] duration-instant hover:bg-accent hover:text-foreground active:bg-fill-strong",
    "focus-key:focus-border",
    "disabled:pointer-events-none disabled:opacity-40",
    sm ? "size-6 [&_svg]:size-3.5" : "size-8 [&_svg]:size-4",
  );

/**
 * Numeric stepper: left-aligned value with − and + buttons grouped on the right. Changed digits
 * roll up or down with the value and the buttons switch off at min / max. Typing, arrow keys,
 * Page Up/Down and the wheel come from the NumberField primitive.
 */
export function Stepper(props: StepperProps) {
  const labels = useLabels("stepper", () => props.labels);
  const locale = useFormatLocale(() => props.locale);
  const field = useField();
  // Derived from the value, so a pending async value suspends instead of being read at mount.
  const [current, setCurrent] = createSignal<number | undefined>(() => props.value ?? props.defaultValue);
  const [direction, setDirection] = createSignal<1 | -1>(1);
  const [editing, setEditing] = createSignal(false);
  const value = () => (props.value !== undefined ? props.value : current());
  const formatter = createMemo(() => new Intl.NumberFormat(locale(), props.format));
  const chars = () => {
    const v = value();
    return Array.from(v == null || Number.isNaN(v) ? "–" : formatter().format(v));
  };
  const sm = () => props.size === "sm";
  return (
    <KNumberField
      data-slot="stepper"
      // Always controlled from here: Kobalte reads a default once, in its body.
      rawValue={value() ?? Number.NaN}
      onRawValueChange={(next: number) => {
        // Kobalte calls this from an effect callback as well as from events.
        const prev = untrack(value);
        if (prev != null && !Number.isNaN(next) && next !== prev) setDirection(next > prev ? 1 : -1);
        setCurrent(next);
        if (!Number.isNaN(next)) props.onChange?.(next);
      }}
      minValue={props.min}
      maxValue={props.max}
      step={props.step ?? 1}
      formatOptions={props.format}
      disabled={props.disabled || field?.disabled()}
      name={props.name}
      class={cn("inline-flex", props.class)}
    >
      <div
        data-slot="stepper-group"
        class={cn(
          "group/stepper inline-flex w-full items-center gap-1 frame-control frame-p-1 bg-muted shadow-well transition-[box-shadow,background-color] duration-instant focus-key-within:focus-border has-disabled:opacity-50",
          sm() ? "h-8 min-w-36" : "h-10 min-w-44",
        )}
      >
        <div class={cn("relative flex h-full min-w-0 flex-1 items-center", sm() ? "ps-2 pe-0.5" : "ps-2.5 pe-1")}>
          <KNumberField.Input
            data-slot="stepper-input"
            id={field?.controlId}
            aria-label={props["aria-label"]}
            aria-labelledby={props["aria-label"] ? undefined : field?.labelId}
            onFocus={() => setEditing(true)}
            onBlur={() => setEditing(false)}
            class={cn(
              "absolute inset-0 w-full bg-transparent text-start font-medium tabular-nums outline-none",
              sm() ? "ps-2 pe-0.5 text-ui" : "ps-2.5 pe-1 text-base",
              editing() ? "text-foreground" : "text-transparent caret-transparent",
            )}
          />
          <KNumberField.HiddenInput />
          {/* Rolling display; hidden while the field is being typed into. */}
          <span
            aria-hidden="true"
            class={cn(
              "pointer-events-none flex items-center justify-start overflow-hidden font-medium text-foreground tabular-nums transition-opacity duration-quick",
              sm() ? "h-6 text-ui" : "h-7 text-base",
              editing() && "opacity-0",
            )}
          >
            <For each={chars()} keyed={false}>
              {(char) => (
                <span class="relative inline-flex h-full items-center justify-center">
                  <Show when={char()} keyed>
                    {(c) => (
                      <span
                        class={cn(
                          "inline-block animate-in fade-in-0 duration-standard ease-ash motion-reduce:slide-in-from-bottom-0 motion-reduce:slide-in-from-top-0",
                          direction() > 0 ? "slide-in-from-bottom-3" : "slide-in-from-top-3",
                        )}
                      >
                        {c}
                      </span>
                    )}
                  </Show>
                </span>
              )}
            </For>
            <Show when={props.unit}>
              <span class="ms-1 text-muted-foreground">{props.unit}</span>
            </Show>
          </span>
        </div>
        <div class="flex shrink-0 items-center gap-0.5">
          <KNumberField.DecrementTrigger data-slot="stepper-decrement" class={stepButton(sm())} aria-label={labels().decrement}>
            <MinusIcon />
          </KNumberField.DecrementTrigger>
          <KNumberField.IncrementTrigger data-slot="stepper-increment" class={stepButton(sm())} aria-label={labels().increment}>
            <PlusIcon />
          </KNumberField.IncrementTrigger>
        </div>
      </div>
    </KNumberField>
  );
}
