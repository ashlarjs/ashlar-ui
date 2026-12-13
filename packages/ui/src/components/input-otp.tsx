import { OTPField, useOTPFieldContext } from "@kobalte/core/otp-field";
import type { JSX } from "@solidjs/web";
import { Show, omit } from "solid-js";
import { cva } from "class-variance-authority";
import { ControlSizeContext, useControlSize, type ControlSize } from "@ashlar-ui/core/control-size";
import { MinusIcon } from "../icons";
import { cn } from "../lib/utils";
import { useField } from "./field";

/*
 * A one-time code field: one slot per character, paste and autofill fill every slot, Backspace walks back.
 * A single transparent input sits over the slots, so the platform's one-time-code autofill works.
 *
 *   <InputOTP maxLength={6}>
 *     <InputOTPGroup><InputOTPSlot index={0} /> … </InputOTPGroup>
 *     <InputOTPSeparator />
 *     <InputOTPGroup> … <InputOTPSlot index={5} /></InputOTPGroup>
 *   </InputOTP>
 */

export type InputOTPProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> & {
  maxLength: number;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Called once every slot is filled: the place to start verifying. */
  onComplete?: (value: string) => void;
  /** Characters allowed, as a regular expression source. Default digits only. */
  pattern?: string;
  name?: string;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  autofocus?: boolean;
  size?: ControlSize;
};

export function InputOTP(props: InputOTPProps) {
  const field = useField();
  const size = useControlSize(() => props.size);
  const rest = omit(props, "class", "size", "children", "pattern", "invalid", "autofocus", "maxLength", "value", "defaultValue", "onChange", "onComplete", "name", "disabled", "required", "aria-label", "aria-labelledby", "aria-describedby");
  const invalid = () => props.invalid || field?.invalid();
  return (
    <ControlSizeContext value={size()}>
      <OTPField
        data-slot="input-otp"
        data-size={size()}
        maxLength={props.maxLength}
        value={props.value}
        defaultValue={props.defaultValue}
        onChange={props.onChange}
        onComplete={props.onComplete}
        name={props.name}
        disabled={props.disabled || field?.disabled()}
        required={props.required}
        validationState={invalid() ? "invalid" : undefined}
        class={cn("group/otp flex items-center gap-2 data-disabled:opacity-64", props.class)}
        {...(rest as object)}
      >
        {props.children}
        <OTPField.Input
          id={field?.controlId}
          aria-label={props["aria-label"]}
          aria-labelledby={props["aria-labelledby"] ?? field?.labelId}
          aria-describedby={props["aria-describedby"]}
          autofocus={props.autofocus}
          pattern={props.pattern ?? "^\\d+$"}
          class="disabled:cursor-not-allowed"
        />
      </OTPField>
    </ControlSizeContext>
  );
}

export function InputOTPGroup(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="input-otp-group" class={cn("flex items-center gap-1.5", props.class)} {...rest} />;
}

// Square slots on the control height scale (xs 24 … lg 36), same well and keyboard focus border as Input.
const slotVariants = cva(
  "relative flex items-center justify-center bg-background font-medium tabular-nums shadow-well transition-[box-shadow,background-color] duration-instant dark:bg-input/32 group-has-[input:focus-visible:not([data-pointer-focus])]/otp:data-active:focus-border data-filled:bg-card group-data-invalid/otp:shadow-[inset_0_0_0_1px_var(--destructive)]",
  {
    variants: {
      size: {
        xs: "size-6 rounded-control-sm text-ui-xs",
        sm: "size-7 rounded-control-md text-ui",
        default: "size-8 rounded-lg text-ui-lg",
        lg: "size-9 rounded-lg text-base",
      },
    },
    defaultVariants: { size: "default" },
  },
);

export function InputOTPSlot(props: JSX.HTMLAttributes<HTMLDivElement> & { index: number }) {
  const ctx = useOTPFieldContext();
  const size = useControlSize<ControlSize>(() => undefined);
  const char = () => ctx.value()[props.index];
  const active = () => ctx.isFocused() && ctx.activeSlots().includes(props.index);
  const rest = omit(props, "class", "index");
  return (
    <div
      data-slot="input-otp-slot"
      data-active={active() ? "" : undefined}
      data-filled={char() ? "" : undefined}
      class={cn(slotVariants({ size: size() }), props.class)}
      {...rest}
    >
      {char()}
      <Show when={active() && !char()}>
        <span aria-hidden="true" class="pointer-events-none absolute inset-y-[28%] w-px animate-pulse bg-foreground motion-reduce:animate-none" />
      </Show>
    </div>
  );
}

export function InputOTPSeparator(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div role="separator" data-slot="input-otp-separator" class={cn("text-muted-foreground/72 [&_svg]:size-3.5", props.class)} {...rest}>
      <MinusIcon />
    </div>
  );
}
