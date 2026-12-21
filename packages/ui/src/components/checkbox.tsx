import type { JSX } from "@solidjs/web";
import { Checkbox as KCheckbox } from "@kobalte/core/checkbox";
import { Show, omit } from "solid-js";
import { cva } from "class-variance-authority";
import { useControlSize, type ControlSize } from "@ashlar-ui/core/control-size";
import { cn } from "../lib/utils";

// Box sizes: sm 14px, default 16px, lg 20px. An `xs` inherited from a Field maps to `sm`.
// Caps scale with `--radius-max` so squircle mode (1.6×) and high `--radius` scale smoothly
// without turning the box into a circle; `--control-radius-sm` overrides the base radius.
export const checkboxVariants = cva("", {
  variants: {
    size: {
      sm: "size-3.5 rounded-[min(var(--control-radius-sm,calc(var(--radius)*0.375)),calc(var(--radius-max)*0.23))]",
      default: "size-4 rounded-[min(var(--control-radius-sm,calc(var(--radius)*0.5)),calc(var(--radius-max)*0.275))]",
      lg: "size-5 rounded-[min(var(--control-radius-sm,calc(var(--radius)*0.6)),calc(var(--radius-max)*0.365))]",
    },
  },
  defaultVariants: { size: "default" },
});

export type CheckboxSize = "sm" | "default" | "lg";

export type CheckboxProps = {
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  required?: boolean;
  name?: string;
  value?: string;
  id?: string;
  size?: ControlSize;
  class?: string;
  /** Shown next to the control; clicking it toggles. */
  label?: JSX.Element;
  /** A quiet second line under the label, linked with `aria-describedby`. */
  description?: JSX.Element;
  /** `start`: control before the text. `end`: text first, control at the far end of the row (settings rows). */
  placement?: "start" | "end";
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
};

/** The check, drawn on stroke by stroke, and the indeterminate dash. Driven by the control's data-checked / data-indeterminate. */
function CheckMarks() {
  return (
    <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" class="pointer-events-none absolute inset-0 size-full">
      {/* Dash offset 1 → 0 draws the check on. Unchecking fades it with the fill instead of running it
          backwards (a retracting stroke shows in the label colour on the empty well); the offset resets after the fade. */}
      <path
        d="M4.4 9.6l3 3 6.2-6.4"
        pathLength={1}
        stroke="currentColor"
        stroke-width={2}
        stroke-linecap="round"
        stroke-linejoin="round"
        class="[stroke-dasharray:1] [stroke-dashoffset:1] opacity-0 [transition:stroke-dashoffset_0s_linear_150ms,opacity_150ms_ease-out] group-data-checked/checkbox:[stroke-dashoffset:0] group-data-checked/checkbox:opacity-100 group-data-checked/checkbox:[transition:stroke-dashoffset_300ms_cubic-bezier(0.22,1,0.36,1)_75ms,opacity_0s] group-data-indeterminate/checkbox:hidden motion-reduce:transition-none"
      />
      {/* The indeterminate dash grows out from the centre. */}
      <path
        d="M5.25 9h7.5"
        stroke="currentColor"
        stroke-width={2}
        stroke-linecap="round"
        class="origin-center scale-x-0 opacity-0 transition-[scale,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] [transform-box:fill-box] group-data-indeterminate/checkbox:scale-x-100 group-data-indeterminate/checkbox:opacity-100 motion-reduce:transition-none"
      />
    </svg>
  );
}

/** The well and its checked fill, shared by Checkbox and CheckboxIndicator. */
const wellClass = cn(
  "group/checkbox relative inline-flex shrink-0 items-center justify-center bg-background text-primary-foreground shadow-[inset_0_0_0_1px_var(--border-control)] outline-none",
  // The dark well only applies while unchecked, so no variant order can paint it over the checked fill.
  "dark:not-data-checked:not-data-indeterminate:bg-input/32",
  "data-checked:bg-primary data-checked:shadow-primary data-indeterminate:bg-primary data-indeterminate:shadow-primary",
  "data-disabled:opacity-64",
);

/**
 * Checkbox in an inset well. Checking fills it primary and draws the check on stroke by stroke;
 * `indeterminate` swaps in a dash.
 */
export function Checkbox(props: CheckboxProps) {
  const sizeOf = useControlSize<ControlSize>(() => props.size);
  const size = (): CheckboxSize => (sizeOf() === "xs" ? "sm" : (sizeOf() as CheckboxSize));
  const rest = omit(props, "size", "class", "invalid", "label", "description", "placement", "aria-label", "aria-labelledby", "aria-describedby");
  return (
    <KCheckbox data-slot="checkbox-root"  class={cn(
        "inline-flex",
        (props.label || props.description) && "items-start gap-2.5",
        props.placement === "end" && "w-full flex-row-reverse justify-between",
      )} validationState={props.invalid ? "invalid" : undefined} {...rest}>
      <KCheckbox.Input
        class="peer"
        aria-label={props["aria-label"]}
        aria-labelledby={props["aria-labelledby"]}
        aria-describedby={props["aria-describedby"]}
      />
      <KCheckbox.Control
        data-slot="checkbox"
        // Kobalte toggles on click. A wrapping label would also activate the input.
        onClick={(event) => {
          if (event.currentTarget.closest("label")) event.preventDefault();
        }}
        data-size={size()}
        class={cn(
          checkboxVariants({ size: size() }),
          wellClass,
          "cursor-pointer after:absolute after:-inset-1",
          "transition-[background-color,box-shadow,scale] duration-150 ease-out active:scale-92 data-disabled:active:scale-100 data-readonly:active:scale-100 motion-reduce:transition-none motion-reduce:active:scale-100",
          // Checked, the fill meets the page, so focus is an inner border 2px in, in the label colour.
          "peer-focus-key:focus-border data-checked:focus-gap-primary data-indeterminate:focus-gap-primary peer-focus-key:data-checked:focus-border-solid peer-focus-key:data-indeterminate:focus-border-solid",
          "data-invalid:shadow-[inset_0_0_0_1px_var(--destructive)] data-disabled:cursor-not-allowed data-readonly:cursor-default",
          props.class,
        )}
      >
        <CheckMarks />
      </KCheckbox.Control>
      <Show when={props.label || props.description}>
        <span data-slot="checkbox-text" class="flex min-w-0 flex-col gap-0.5">
          <Show when={props.label}>
            <KCheckbox.Label class="cursor-pointer text-ui leading-tight font-medium select-none data-disabled:cursor-not-allowed data-disabled:text-muted-foreground">
              {props.label}
            </KCheckbox.Label>
          </Show>
          <Show when={props.description}>
            <KCheckbox.Description class="text-ui-sm leading-snug text-muted-foreground">{props.description}</KCheckbox.Description>
          </Show>
        </span>
      </Show>
    </KCheckbox>
  );
}

/**
 * The checkbox's look without the control: no input, no focus, hidden from assistive tech. For
 * rows that are themselves the control and only show their state, such as a multiple-selection
 * List or a menu item, where a real Checkbox would add a second tab stop inside the row.
 *
 *   <List selectionMode="multiple" …>{(item, state) => <Item><CheckboxIndicator checked={state.selected()} />…</Item>}</List>
 */
export function CheckboxIndicator(props: {
  checked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  size?: ControlSize;
  class?: string;
}) {
  const sizeOf = useControlSize<ControlSize>(() => props.size);
  const size = (): CheckboxSize => (sizeOf() === "xs" ? "sm" : (sizeOf() as CheckboxSize));
  return (
    <span
      aria-hidden="true"
      data-slot="checkbox-indicator"
      data-size={size()}
      data-checked={props.checked && !props.indeterminate ? "" : undefined}
      data-indeterminate={props.indeterminate ? "" : undefined}
      data-disabled={props.disabled ? "" : undefined}
      class={cn(
        checkboxVariants({ size: size() }),
        wellClass,
        "pointer-events-none transition-[background-color,box-shadow] duration-150 ease-out motion-reduce:transition-none",
        props.class,
      )}
    >
      <CheckMarks />
    </span>
  );
}
