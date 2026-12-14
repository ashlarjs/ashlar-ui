import { RadioGroup as KRadioGroup } from "@kobalte/core/radio-group";
import type { JSX } from "@solidjs/web";
import { Show, createContext, omit, onSettled, useContext } from "solid-js";
import { cva } from "class-variance-authority";
import { useControlSize, type ControlSize } from "@ashlar-ui/core/control-size";
import { trackSelected } from "../lib/glide";
import { cn, type KobalteAttrs } from "../lib/utils";
import { useField } from "./field";

// Circle sizes: sm 14px, default 16px, lg 20px; the dot keeps half the diameter.
// An `xs` inherited from a Field maps to `sm`.
export const radioVariants = cva("", {
  variants: {
    size: {
      sm: "size-3.5 [&_[data-slot=radio-dot]]:size-1.5",
      default: "size-4 [&_[data-slot=radio-dot]]:size-2",
      lg: "size-5 [&_[data-slot=radio-dot]]:size-2.5",
    },
  },
  defaultVariants: { size: "default" },
});

export type RadioSize = "sm" | "default" | "lg";

const RadioSizeContext = createContext<RadioSize | null>(null);

export type RadioGroupProps = KobalteAttrs<Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange">> & {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  orientation?: "horizontal" | "vertical";
  /** Sizes every radio in the group. */
  size?: RadioSize;
};

/** Groups radios with roving focus: arrow keys move and select. */
export function RadioGroup(props: RadioGroupProps) {
  const field = useField();
  const rest = omit(props, "class", "size", "invalid", "children");
  let dot!: HTMLSpanElement;
  // One dot for the whole group travels to the new choice; each radio's own dot only shows before this runs.
  onSettled(() => {
    const group = dot.parentElement;
    if (!group) return;
    group.dataset.glide = "";
    const stop = trackSelected(group, dot, () => group.querySelector<HTMLElement>('[data-slot="radio"][data-checked] [data-slot="radio-dot"]'), ["data-checked"]);
    return () => {
      stop();
      delete group.dataset.glide;
    };
  });
  return (
    <RadioSizeContext value={props.size ?? null}>
      <KRadioGroup
        data-slot="radio-group"
        data-size={props.size}
        aria-labelledby={field?.labelId}
        validationState={props.invalid || field?.invalid() ? "invalid" : undefined}
        class={cn("relative flex flex-col gap-3 aria-[orientation=horizontal]:flex-row aria-[orientation=horizontal]:flex-wrap", props.class)}
        {...(rest as any)}
      >
        {props.children}
        <span ref={dot} aria-hidden="true" data-slot="radio-travel" class="pointer-events-none absolute top-0 left-0 rounded-full bg-primary opacity-0" />
      </KRadioGroup>
    </RadioSizeContext>
  );
}

export type RadioProps = KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>> & {
  value: string;
  disabled?: boolean;
  size?: RadioSize;
  /** Shown next to the circle; clicking it selects. */
  label?: JSX.Element;
  /** A quiet second line under the label. */
  description?: JSX.Element;
};

export function Radio(props: RadioProps) {
  const groupSize = useContext(RadioSizeContext);
  const inherited = useControlSize<ControlSize>(() => props.size ?? groupSize ?? undefined);
  const size = (): RadioSize => (inherited() === "xs" ? "sm" : (inherited() as RadioSize));
  const rest = omit(props, "class", "size", "label", "description", "children");
  return (
    <KRadioGroup.Item
      data-slot="radio-item"
      class={cn("inline-flex", (props.label || props.description) && "items-start gap-2.5")}
      {...(rest as any)}
    >
      <KRadioGroup.ItemInput class="peer" />
      <KRadioGroup.ItemControl
        data-slot="radio"
        data-size={size()}
        class={cn(
          radioVariants({ size: size() }),
          "group/radio relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full bg-background shadow-[inset_0_0_0_1px_var(--border-control)] outline-none after:absolute after:-inset-1 dark:bg-input/32",
          "transition-[background-color,box-shadow,scale] duration-instant active:scale-92 data-disabled:active:scale-100 motion-reduce:active:scale-100 data-checked:shadow-[inset_0_0_0_1px_var(--primary)]",
          // Checked, the edge is already strong, so focus adds a line 2px inside it in the focus colour.
          "data-checked:focus-gap-background data-checked:[--focus-border-solid:var(--focus-border)] peer-focus-key:data-checked:focus-border-solid",
          "peer-focus-key:focus-border data-invalid:shadow-[inset_0_0_0_1px_var(--destructive)] data-disabled:cursor-not-allowed data-disabled:opacity-64",
          props.class,
        )}
      >
        <KRadioGroup.ItemIndicator forceMount class="flex items-center justify-center">
          <span
            data-slot="radio-dot"
            class="block scale-0 rounded-full bg-primary transition-transform duration-standard ease-spring group-data-checked/radio:scale-100 in-data-glide:invisible motion-reduce:transition-none"
          />
        </KRadioGroup.ItemIndicator>
      </KRadioGroup.ItemControl>
      <Show when={props.label || props.description}>
        <span data-slot="radio-text" class="flex min-w-0 flex-col gap-0.5">
          <Show when={props.label}>
            <KRadioGroup.ItemLabel class="cursor-pointer text-ui leading-tight font-medium select-none data-disabled:cursor-not-allowed data-disabled:text-muted-foreground">
              {props.label}
            </KRadioGroup.ItemLabel>
          </Show>
          <Show when={props.description}>
            <KRadioGroup.ItemDescription class="text-ui-sm leading-snug text-muted-foreground">{props.description}</KRadioGroup.ItemDescription>
          </Show>
        </span>
      </Show>
    </KRadioGroup.Item>
  );
}
