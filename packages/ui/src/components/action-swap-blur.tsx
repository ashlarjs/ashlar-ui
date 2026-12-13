import type { JSX } from "@solidjs/web";
import { Show, createEffect, createMemo, createSignal, omit, onCleanup, untrack } from "solid-js";
import { animate } from "motion";
import { DURATION, EASE_OUT, reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";
import { Button, type ButtonProps } from "./button";

/* Shared engine for the action-swap family (blur, roll). */
export type ActionSwapAnimation = "blur" | "roll";

export type ActionSwapItem = {
  /** Stable id of the state. */
  value: string;
  label: JSX.Element;
  icon?: JSX.Element;
  /** Accessible name when the label is not plain text or the button is icon-only. */
  ariaLabel?: string;
};

const ENTER: Record<ActionSwapAnimation, { text: Record<string, unknown>; icon: Record<string, unknown> }> = {
  blur: {
    text: { opacity: [0, 1], scale: [0.94, 1], filter: ["blur(8px)", "blur(0px)"] },
    icon: { opacity: [0, 1], scale: [0.25, 1], filter: ["blur(4px)", "blur(0px)"] },
  },
  roll: {
    text: { opacity: [0, 1], y: ["90%", "0%"], filter: ["blur(3px)", "blur(0px)"] },
    icon: { opacity: [0, 1], y: ["110%", "0%"], filter: ["blur(3px)", "blur(0px)"] },
  },
};

/** Plays the entrance on mount; under reduced motion only a fade. */
function enter(el: HTMLElement, keyframes: Record<string, unknown>) {
  const frames = reducedMotion() ? { opacity: [0, 1] } : keyframes;
  animate(el, frames as never, { duration: reducedMotion() ? DURATION.quick : DURATION.standard, ease: EASE_OUT as never });
}

export type ActionSwapTextProps = {
  /** Identity of the current label; a new value triggers the swap. */
  value: string;
  children: JSX.Element;
  animation?: ActionSwapAnimation;
  class?: string;
};

/** Label slot that swaps its content with a blur or a roll. */
export function ActionSwapText(props: ActionSwapTextProps) {
  const label = createMemo(() => props.children);
  return (
    <span
      data-slot="action-swap-text"
      class={cn("relative -my-[0.1em] inline-block py-[0.1em] align-bottom whitespace-nowrap", (props.animation ?? "blur") === "roll" && "[clip-path:inset(0_-100vw)]", props.class)}
    >
      <Show when={props.value} keyed>
        {(_key: string) => (
          <span ref={(el) => enter(el, ENTER[props.animation ?? "blur"].text)} class="inline-block whitespace-nowrap will-change-[transform,filter,opacity]">
            {label()}
          </span>
        )}
      </Show>
    </span>
  );
}

export type ActionSwapIconProps = ActionSwapTextProps;

/** Icon slot: the new glyph arrives in the same cell. */
export function ActionSwapIcon(props: ActionSwapIconProps) {
  const glyph = createMemo(() => props.children);
  return (
    <span
      data-slot="action-swap-icon"
      aria-hidden="true"
      class={cn(
        "relative inline-grid size-4 shrink-0 place-items-center [&_svg]:size-full",
        props.animation === "roll" && "[clip-path:inset(-2px)]",
        props.class,
      )}
    >
      <Show when={props.value} keyed>
        {(_key: string) => (
          <span ref={(el) => enter(el, ENTER[props.animation ?? "blur"].icon)} class="col-start-1 row-start-1 inline-flex size-full items-center justify-center">
            {glyph()}
          </span>
        )}
      </Show>
    </span>
  );
}

export type ActionSwapButtonProps = Omit<ButtonProps, "children" | "value" | "onChange"> & {
  items: ActionSwapItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, item: ActionSwapItem) => void;
  animation?: ActionSwapAnimation;
  /** Hide the label and show only the icon slot (defaults on for icon sizes). */
  iconOnly?: boolean;
  /** Advance to the next item on click. Turn off to drive `value` yourself. Default true. */
  cycle?: boolean;
  /** Milliseconds after which the button returns to its first item, e.g. "Copied" → "Copy". */
  resetAfter?: number;
};

/** Button whose label and icon swap between states, e.g. a copy button. */
export function ActionSwapButton(props: ActionSwapButtonProps) {
  const items = createMemo(() => props.items);
  const [internal, setInternal] = createSignal(untrack(() => props.defaultValue ?? props.items[0]?.value));
  const current = () => props.value ?? internal();
  const index = () => Math.max(0, items().findIndex((item) => item.value === current()));
  const active = () => items()[index()];
  const hasIcon = () => items().some((item) => item.icon != null);
  const iconOnly = () => props.iconOnly ?? String(props.size ?? "").startsWith("icon");
  const select = (item: ActionSwapItem) => {
    setInternal(item.value);
    props.onChange?.(item.value, item);
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(timer));
  createEffect(
    () => [active()?.value, items()[0], props.resetAfter] as const,
    ([v, first, resetAfter]) => {
      clearTimeout(timer);
      if (!resetAfter || !first || v === first.value) return;
      timer = setTimeout(() => select(first), resetAfter);
    },
  );

  const labelText = () => active()?.ariaLabel ?? (typeof active()?.label === "string" ? (active()!.label as string) : undefined);
  const rest = omit(props, "items", "value", "defaultValue", "onChange", "animation", "iconOnly", "cycle", "resetAfter", "class", "onClick", "aria-label");
  return (
    <Button
      data-slot="action-swap-button"
      class={cn("overflow-hidden", props.class)}
      aria-label={props["aria-label"] ?? (iconOnly() ? labelText() : active()?.ariaLabel)}
      onClick={(event) => {
        if (typeof props.onClick === "function") (props.onClick as (e: MouseEvent) => void)(event);
        if (event.defaultPrevented || props.cycle === false || items().length < 2) return;
        select(items()[(index() + 1) % items().length]);
      }}
      {...rest}
    >
      <Show when={hasIcon()}>
        <ActionSwapIcon value={active()?.value ?? ""} animation={props.animation}>
          {active()?.icon}
        </ActionSwapIcon>
      </Show>
      <Show when={!iconOnly()}>
        <ActionSwapText value={active()?.value ?? ""} animation={props.animation}>
          {active()?.label}
        </ActionSwapText>
      </Show>
      {/* Announce the new state; the button's name alone may not be re-read. */}
      <span class="sr-only" aria-live="polite">
        {labelText()}
      </span>
    </Button>
  );
}

/* Blur preset: the label and icon re-form from a blur with a fade and a slight scale. */
export function ActionSwapBlurButton(props: Omit<ActionSwapButtonProps, "animation">) {
  return <ActionSwapButton {...props} animation="blur" />;
}
export function ActionSwapBlurText(props: Omit<ActionSwapTextProps, "animation">) {
  return <ActionSwapText {...props} animation="blur" />;
}
export function ActionSwapBlurIcon(props: Omit<ActionSwapIconProps, "animation">) {
  return <ActionSwapIcon {...props} animation="blur" />;
}
