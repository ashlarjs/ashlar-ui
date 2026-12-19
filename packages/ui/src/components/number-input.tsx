import { NumberField as KNumberField } from "@kobalte/core/number-field";
import type { JSX } from "@solidjs/web";
import { Show, createSignal, createUniqueId } from "solid-js";
import { useControlSize, type ControlSize } from "@ashlar-ui/core/control-size";
import { MinusIcon, PlusIcon } from "../icons";
import { cn } from "../lib/utils";
import { useField, useFieldControl } from "./field";
import { useLabels } from "./locale-provider";
import type { UiMessages } from "./locale-provider";

/*
 * NumberInput: a text field for numbers with − and + at its ends, a quiet prefix and unit,
 * and bounds it never lets a value past. Typing, arrow keys, Page Up/Down and Home/End come
 * from the NumberField primitive. For a compact counter with rolling digits use Stepper.
 */

export type NumberInputProps = {
  /** The number; null is an empty field. */
  value?: number | null;
  defaultValue?: number | null;
  /** After every step, and when typing ends (blur or Enter), with the clamped number or null. */
  onChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Page Up / Page Down. Default step × 10. */
  largeStep?: number;
  /** How the value shows once you leave the field, e.g. `{ style: "percent" }`. */
  formatOptions?: Intl.NumberFormatOptions;
  /** Quiet text before the value, e.g. "$". */
  prefix?: JSX.Element;
  /** Quiet text after the value, e.g. "tokens". */
  unit?: JSX.Element;
  size?: ControlSize;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  /** Submits the plain number (4000, not "4,000"). */
  name?: string;
  labels?: Partial<UiMessages["numberInput"]>;
  class?: string;
  inputClass?: string;
  "aria-label"?: string;
};

const sizes: Record<ControlSize, { box: string; button: string; text: string }> = {
  xs: { box: "h-6 rounded-control-sm p-0.5 gap-0.5", button: "size-5 [&_svg]:size-3", text: "text-ui-xs" },
  sm: { box: "h-7 rounded-control-md p-0.5 gap-0.5", button: "size-6 [&_svg]:size-3.5", text: "text-ui" },
  default: { box: "h-8 rounded-lg p-1 gap-1", button: "size-6 [&_svg]:size-3.5", text: "text-ui" },
  lg: { box: "h-9 rounded-lg p-1 gap-1", button: "size-7 [&_svg]:size-4", text: "text-ui-lg" },
};

const button =
  "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-inner text-muted-foreground outline-none select-none transition-[background-color,color] duration-instant hover:bg-accent hover:text-foreground active:bg-fill-strong focus-key:focus-border disabled:pointer-events-none disabled:opacity-40";

export function NumberInput(props: NumberInputProps) {
  const labels = useLabels("numberInput", () => props.labels);
  const field = useField();
  const control = useFieldControl();
  const size = useControlSize(() => props.size);
  const s = () => sizes[size()];
  const id = createUniqueId();
  // The prefix and unit are read with the value through aria-describedby.
  const describedBy = () =>
    [props.prefix ? `num-${id}-prefix` : "", props.unit ? `num-${id}-unit` : "", control["aria-describedby"] ?? ""].filter(Boolean).join(" ") || undefined;
  // Derived from the value, so a pending async value suspends instead of being read at mount.
  // Kobalte gets it controlled: it reads a default once, in its body.
  const [inner, setInner] = createSignal<number | null | undefined>(() => props.value ?? props.defaultValue);
  const value = () => (props.value !== undefined ? props.value : inner());
  return (
    <KNumberField
      data-slot="number-input"
      data-size={size()}
      rawValue={value() ?? Number.NaN}
      onRawValueChange={(v: number) => {
        const next = Number.isNaN(v) ? null : v;
        setInner(next);
        props.onChange?.(next);
      }}
      minValue={props.min}
      maxValue={props.max}
      step={props.step ?? 1}
      largeStep={props.largeStep ?? (props.step ?? 1) * 10}
      formatOptions={props.formatOptions}
      changeOnWheel={false}
      name={props.name}
      disabled={props.disabled || field?.disabled()}
      readOnly={props.readOnly}
      required={props.required || field?.required()}
      validationState={props.invalid || field?.invalid() ? "invalid" : undefined}
      class={cn(
        "group/num flex w-full min-w-32 items-center bg-background shadow-well transition-[box-shadow,background-color] duration-instant focus-key-within:focus-border data-disabled:pointer-events-none data-disabled:opacity-64 data-invalid:ring-2 data-invalid:ring-destructive/30 dark:bg-input/32",
        s().box,
        props.class,
      )}
    >
      <KNumberField.DecrementTrigger aria-label={labels().decrement} class={cn(button, s().button)}>
        <MinusIcon />
      </KNumberField.DecrementTrigger>
      <Show when={props.prefix}>
        <span id={`num-${id}-prefix`} class={cn("flex shrink-0 items-center ps-1 text-muted-foreground [&_svg]:size-4", s().text)}>
          {props.prefix}
        </span>
      </Show>
      <KNumberField.Input
        id={control.id}
        aria-describedby={describedBy()}
        aria-label={props["aria-label"]}
        placeholder={props.placeholder}
        class={cn("h-full min-w-0 flex-1 bg-transparent px-1 tabular-nums outline-none placeholder:text-muted-foreground/72", s().text, props.inputClass)}
      />
      <Show when={props.unit}>
        <span id={`num-${id}-unit`} class={cn("shrink-0 pe-1 text-muted-foreground", s().text)}>
          {props.unit}
        </span>
      </Show>
      <KNumberField.IncrementTrigger aria-label={labels().increment} class={cn(button, s().button)}>
        <PlusIcon />
      </KNumberField.IncrementTrigger>
      <KNumberField.HiddenInput />
    </KNumberField>
  );
}
