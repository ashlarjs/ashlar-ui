import { PasswordInput as KPasswordInput } from "@kobalte/core/password-input";
import { omit } from "solid-js";
import { useControlSize, type ControlSize } from "@ashlar-ui/core/control-size";
import { EyeIcon, EyeOffIcon } from "../icons";
import { cn } from "../lib/utils";
import { useField, useFieldControl } from "./field";
import { inputVariants, type InputProps } from "./input";
import { useLabels } from "./locale-provider";
import type { UiMessages } from "./locale-provider";

/*
 * Password field with a show / hide button inside its end edge. Built on Kobalte's PasswordInput,
 * so the button is a real toggle (aria-pressed, aria-controls). Takes every Input prop and joins a
 * Field like Input does, plus `revealed` / `onRevealedChange`.
 */

// The reveal button stays a square inset 2-4px from the field edge at every size.
const revealClass: Record<ControlSize, string> = {
  xs: "end-0.5 size-5 rounded-xs [&_svg]:size-3.5",
  sm: "end-0.5 size-6 rounded-md [&_svg]:size-4",
  default: "end-1 size-6 rounded-md [&_svg]:size-4",
  lg: "end-1 size-7 rounded-md [&_svg]:size-4",
};

export type PasswordInputProps = Omit<InputProps, "type" | "value" | "defaultValue"> & {
  value?: string;
  defaultValue?: string;
  revealed?: boolean;
  defaultRevealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  /**
   * Name of the reveal button. It stays the same in both states; `aria-pressed` says whether the
   * password is shown. `hide` is kept for compatibility and no longer used.
   */
  labels?: Partial<UiMessages["passwordInput"]>;
};

export function PasswordInput(props: PasswordInputProps) {
  const labels = useLabels("passwordInput", () => props.labels);
  const size = useControlSize(() => props.size);
  const field = useField();
  const control = useFieldControl();
  const rest = omit(
    props,
    "revealed",
    "defaultRevealed",
    "onRevealedChange",
    "labels",
    "class",
    "size",
    "value",
    "defaultValue",
    "name",
    "disabled",
    "required",
    "readonly",
    "aria-invalid",
  );
  return (
    <KPasswordInput
      data-slot="password-input"
      data-size={size()}
      class="relative flex w-full"
      value={props.value}
      defaultValue={props.defaultValue}
      name={props.name as string | undefined}
      disabled={props.disabled || field?.disabled()}
      required={props.required || field?.required()}
      readOnly={props.readonly === "" || !!props.readonly}
      validationState={props["aria-invalid"] === "true" || field?.invalid() ? "invalid" : undefined}
      visible={props.revealed}
      defaultVisible={props.defaultRevealed}
      onVisibleChange={(v: boolean) => props.onRevealedChange?.(v)}
      translations={{ visibilityTrigger: labels().show }}
    >
      <KPasswordInput.Input
        id={control.id}
        // Kobalte falls back to a generated name; submit only under the name the caller gave.
        name={props.name as string | undefined}
        aria-describedby={control["aria-describedby"]}
        data-slot="input"
        data-size={size()}
        class={cn(inputVariants({ size: size() }), size() === "xs" ? "pe-6" : size() === "sm" ? "pe-8" : "pe-9", props.class)}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        {...(rest as any)}
      />
      <KPasswordInput.VisibilityTrigger
        class={cn(
          "absolute top-1/2 flex -translate-y-1/2 cursor-pointer items-center justify-center text-muted-foreground outline-none transition-colors duration-instant hover:bg-secondary hover:text-foreground focus-key:focus-border disabled:pointer-events-none disabled:opacity-64",
          revealClass[size()],
        )}
      >
        <KPasswordInput.Indicator
          class="flex animate-pop"
          fallback={
            <span class="flex animate-pop">
              <EyeIcon />
            </span>
          }
        >
          <EyeOffIcon />
        </KPasswordInput.Indicator>
      </KPasswordInput.VisibilityTrigger>
    </KPasswordInput>
  );
}
