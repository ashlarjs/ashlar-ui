import type { JSX } from "@solidjs/web";
import { Show, action, createMemo, createOptimistic, createSignal, omit, onCleanup, untrack } from "solid-js";
import { CheckIcon, LoaderIcon, XIcon } from "../icons";
import { cn } from "../lib/utils";
import { Button, type ButtonProps } from "./button";
import { useLabels } from "./locale-provider";

export type ButtonState = "idle" | "loading" | "success" | "error";

export type StatefulButtonProps = Omit<ButtonProps, "children"> & {
  /**
   * Work to run on click. The button shows loading until it settles, then success, or error if it
   * throws or rejects. Pass a Solid `action` and its optimistic writes roll back on failure.
   */
  action?: (event: MouseEvent) => unknown;
  /** Called with what `action` threw or rejected with. */
  onError?: (error: unknown) => void;
  /** How long the success or error face stays before the button returns to idle, in ms. Default 1600. */
  resetAfter?: number;
  /** Set the face by hand instead of from `action`. Loading blocks clicks but keeps focus. */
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
 *
 * With `action`, the button runs the work inside a Solid 2 `action`. Loading is an optimistic
 * value written at the start of that action: it reverts to idle on its own when the action
 * settles, so nothing has to set it back, and a nested action's optimistic writes join the same
 * transaction.
 *
 *   const save = action(function* (title: string) {
 *     setTitle(title);            // optimistic: reverts if the request fails
 *     yield api.save(title);
 *     refresh(doc);
 *   });
 *   <StatefulButton action={() => save(draft())}>Save</StatefulButton>
 */
export function StatefulButton(props: StatefulButtonProps) {
  const labels = useLabels("buttonStateful");
  const [running, setRunning] = createOptimistic(false);
  // What the last run ended with. This is feedback shown after the action has settled, which the
  // graph has no value for, so it is a plain signal that a timer returns to idle.
  const [outcome, setOutcome] = createSignal<"idle" | "success" | "error">("idle");
  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(timer));

  const run = action(function* (event: MouseEvent) {
    setRunning(true);
    clearTimeout(timer);
    const work = untrack(() => props.action);
    try {
      yield Promise.resolve(work?.(event));
      setOutcome("success");
    } catch (error) {
      setOutcome("error");
      untrack(() => props.onError)?.(error);
    }
    timer = setTimeout(() => setOutcome("idle"), untrack(() => props.resetAfter) ?? 1600);
  });

  const state = (): ButtonState => props.state ?? (running() ? "loading" : outcome());
  const busy = () => state() === "loading";
  const variant = () => props.variant ?? "default";
  const label = createMemo(() => props.children);
  const text = () =>
    state() === "loading"
      ? (props.loadingText ?? labels().loading)
      : state() === "success"
        ? (props.successText ?? labels().success)
        : state() === "error"
          ? (props.errorText ?? labels().error)
          : label();
  const rest = omit(
    props,
    "action",
    "onError",
    "resetAfter",
    "state",
    "children",
    "loadingText",
    "successText",
    "errorText",
    "icon",
    "tint",
    "variant",
    "class",
    "onClick",
  );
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
        if (props.action) void run(e);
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
