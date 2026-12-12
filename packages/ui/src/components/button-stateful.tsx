import type { JSX } from "@solidjs/web";
import { Show, createMemo, omit } from "solid-js";
import { CheckIcon, LoaderIcon, XIcon } from "../icons";
import { cn } from "../lib/utils";
import { Button, type ButtonProps } from "./button";

export type ButtonState = "idle" | "loading" | "success" | "error";

export type StatefulButtonProps = Omit<ButtonProps, "children"> & {
  /** Which face the button shows. Loading blocks clicks but keeps focus. */
  state?: ButtonState;
  children: JSX.Element;
  loadingText?: JSX.Element;
  successText?: JSX.Element;
  errorText?: JSX.Element;
  /** Optional trailing icon shown only while idle. */
  icon?: JSX.Element;
  /** Tint the surface green / red on success / error (default variant only). Default true. */
  tint?: boolean;
};

/**
 * A button that walks through idle → loading → success / error. Each face rises in from below
 * through a soft blur; the label change is announced politely.
 */
export function StatefulButton(props: StatefulButtonProps) {
  const state = () => props.state ?? "idle";
  const busy = () => state() === "loading";
  const variant = () => props.variant ?? "default";
  const label = createMemo(() => props.children);
  const text = () =>
    state() === "loading"
      ? (props.loadingText ?? "Working…")
      : state() === "success"
        ? (props.successText ?? "Done")
        : state() === "error"
          ? (props.errorText ?? "Try again")
          : label();
  const rest = omit(props, "state", "children", "loadingText", "successText", "errorText", "icon", "tint", "variant", "class", "onClick");
  return (
    <Button
      data-slot="button-stateful"
      data-state={state()}
      variant={variant()}
      aria-busy={busy() ? "true" : undefined}
      aria-disabled={busy() ? "true" : undefined}
      onClick={(e) => {
        if (busy()) return e.preventDefault();
        if (typeof props.onClick === "function") (props.onClick as (e: MouseEvent) => void)(e);
      }}
      class={cn(
        "overflow-hidden transition-[background-color,box-shadow,color] duration-quick data-[state=loading]:cursor-progress",
        props.tint !== false &&
          variant() === "default" &&
          "data-[state=error]:bg-destructive data-[state=error]:text-destructive-foreground data-[state=success]:bg-success data-[state=success]:text-success-foreground",
        props.class,
      )}
      {...rest}
    >
      <Show when={state()} keyed>
        {(s) => (
          <span
            aria-hidden="true"
            class="inline-flex animate-in items-center gap-1.5 whitespace-nowrap fade-in-0 slide-in-from-bottom-2 duration-standard ease-ash motion-reduce:slide-in-from-bottom-0"
          >
            <Show when={s === "loading"}>
              <LoaderIcon class="animate-spin motion-reduce:animate-none" />
            </Show>
            <Show when={s === "success"}>
              <CheckIcon />
            </Show>
            <Show when={s === "error"}>
              <XIcon />
            </Show>
            {text()}
            <Show when={s === "idle"}>{props.icon}</Show>
          </span>
        )}
      </Show>
      <span class="sr-only" aria-live="polite">
        {text()}
      </span>
    </Button>
  );
}
