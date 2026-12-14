import type { JSX } from "@solidjs/web";
import { Switch as KSwitch } from "@kobalte/core/switch";
import { Show, createSignal, omit, onCleanup } from "solid-js";
import { cva } from "class-variance-authority";
import { useControlSize, type ControlSize } from "@ashlar-ui/core/control-size";
import { CheckIcon, LoaderIcon } from "../icons";
import { cn } from "../lib/utils";

/*
 * Toggle control: pill track and thumb with press stretch, horizontal pointer dragging,
 * optional track glyphs, and optimistic async saves.
 */
export const switchVariants = cva(
  [
    "group/switch relative inline-flex h-(--switch-h) w-(--switch-w) shrink-0 cursor-pointer items-center rounded-full p-0.5 outline-none select-none",
    "bg-foreground/20 dark:bg-foreground/25 transition-[background-color,box-shadow] duration-200 ease-out",
    "[--switch-dir:1] [--switch-stretch:0px] [--switch-x:0px] rtl:[--switch-dir:-1]",
    "after:absolute after:-inset-1.5 pointer-coarse:after:-inset-3",
    "peer-focus-key:focus-border",
    // On, the track is a solid fill, so focus is an inner border 2px in, in the thumb colour.
    "[--focus-border-solid:var(--primary-foreground)] data-checked:focus-gap-primary peer-focus-key:data-checked:focus-border-solid",
    "data-invalid:ring-2 data-invalid:ring-destructive/30",
    "data-dragging:[--switch-x:var(--switch-drag)]",
    "data-[drag=off]:bg-foreground/20 dark:data-[drag=off]:bg-foreground/25",
    "data-[drag=on]:bg-primary dark:data-[drag=on]:bg-primary",
    "[&:not([data-dragging])[data-checked]]:bg-primary dark:[&:not([data-dragging])[data-checked]]:bg-primary",
    "[&:not([data-dragging])[data-checked]]:[--switch-x:calc(var(--switch-w)-var(--switch-thumb)-4px-var(--switch-stretch))]",
    "[&:active:not([data-disabled]):not([data-readonly]):not([data-pending])]:[--switch-stretch:4px]",
    "data-pending:cursor-progress data-readonly:cursor-default",
    "data-disabled:cursor-not-allowed data-disabled:opacity-64",
    "forced-colors:border forced-colors:data-checked:bg-[Highlight]",
  ],
  {
    variants: {
      size: {
        sm: "[--switch-h:1rem] [--switch-thumb:0.75rem] [--switch-w:1.75rem]",
        default: "[--switch-h:1.25rem] [--switch-thumb:1rem] [--switch-w:2.25rem]",
        lg: "[--switch-h:1.5rem] [--switch-thumb:1.25rem] [--switch-w:2.75rem]",
      },
    },
    defaultVariants: { size: "default" },
  },
);

export type SwitchSize = "sm" | "default" | "lg";

export type SwitchProps = {
  checked?: boolean;
  defaultChecked?: boolean;
  /** Returning a Promise flips optimistically, shows a thumb loader past 400ms, and shakes back on error. */
  onChange?: (checked: boolean) => unknown;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  required?: boolean;
  name?: string;
  value?: string;
  id?: string;
  size?: ControlSize;
  /** Show check and off-ring glyphs inside the track. */
  icons?: boolean;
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

const isThenable = (v: unknown): v is PromiseLike<unknown> =>
  typeof v === "object" && v !== null && typeof (v as PromiseLike<unknown>).then === "function";

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Switch(props: SwitchProps) {
  const sizeOf = useControlSize<ControlSize>(() => props.size);
  const size = (): SwitchSize => (sizeOf() === "xs" ? "sm" : (sizeOf() as SwitchSize));
  const [internal, setInternal] = createSignal(props.defaultChecked ?? false);
  const [pending, setPending] = createSignal(false);
  const [optimistic, setOptimistic] = createSignal<boolean | null>(null);
  const [slow, setSlow] = createSignal(false);
  const controlled = () => props.checked !== undefined;
  const checked = () => {
    const o = optimistic();
    return pending() && o !== null ? o : controlled() ? !!props.checked : internal();
  };
  let control: HTMLDivElement | undefined;
  let latest = 0;
  let slowTimer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => {
    latest++;
    clearTimeout(slowTimer);
  });

  const shake = () => {
    if (!control || reducedMotion() || typeof control.animate !== "function") return;
    control.animate(
      [0, -3, 3, -2, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 320, easing: "ease-out" },
    );
  };

  const change = (next: boolean) => {
    if (pending()) return;
    if (!controlled()) setInternal(next);
    const result = props.onChange?.(next);
    if (!isThenable(result)) return;
    const id = ++latest;
    setOptimistic(next);
    setPending(true);
    slowTimer = setTimeout(() => setSlow(true), 400);
    const settle = (ok: boolean) => {
      if (latest !== id) return;
      clearTimeout(slowTimer);
      setSlow(false);
      setPending(false);
      setOptimistic(null);
      if (!ok) {
        if (!controlled()) setInternal(!next);
        shake();
      }
    };
    Promise.resolve(result).then(() => settle(true), () => settle(false));
  };

  // Horizontal dragging: the thumb follows the pointer; release past the midpoint decides.
  let drag: { id: number; startX: number; from: boolean; max: number; moved: boolean; position: number } | null = null;
  let suppressClick = false;
  const blocked = () => !!(props.disabled || props.readOnly || pending());

  const onPointerDown = (e: PointerEvent) => {
    if (!control || e.button !== 0 || blocked()) return;
    drag = { id: e.pointerId, startX: e.clientX, from: control.hasAttribute("data-checked"), max: 0, moved: false, position: 0 };
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!drag || !control || e.pointerId !== drag.id) return;
    const rtl = getComputedStyle(control).direction === "rtl";
    const delta = (e.clientX - drag.startX) * (rtl ? -1 : 1);
    if (!drag.moved && Math.abs(delta) < 3) return;
    if (!drag.moved) {
      const thumb = control.querySelector<HTMLElement>("[data-slot=switch-thumb]");
      drag.max = Math.max(0, control.clientWidth - (thumb?.offsetWidth ?? 0) - 4);
      drag.moved = true;
      control.setPointerCapture?.(e.pointerId);
      control.setAttribute("data-dragging", "");
    }
    drag.position = Math.min(drag.max, Math.max(0, (drag.from ? drag.max : 0) + delta));
    control.setAttribute("data-drag", drag.position > drag.max / 2 ? "on" : "off");
    control.style.setProperty("--switch-drag", `${drag.position}px`);
  };
  const finish = (e: PointerEvent) => {
    const state = drag;
    drag = null;
    if (!state || !control || !state.moved) return;
    control.removeAttribute("data-dragging");
    control.removeAttribute("data-drag");
    control.style.removeProperty("--switch-drag");
    if (control.hasPointerCapture?.(e.pointerId)) control.releasePointerCapture(e.pointerId);
    const to = state.position > state.max / 2;
    // The click that follows pointerup toggles; let it through only when the drag changed the value.
    suppressClick = to === state.from || e.type !== "pointerup";
    setTimeout(() => (suppressClick = false), 0);
  };
  const onClickCapture = (e: MouseEvent) => {
    if (suppressClick) {
      e.preventDefault();
      e.stopPropagation();
      suppressClick = false;
    }
  };

  const rest = omit(props, "checked", "defaultChecked", "onChange", "size", "icons", "class", "invalid", "readOnly", "aria-label", "aria-labelledby", "aria-describedby");

  return (
    <KSwitch
      data-slot="switch-root"
       class={cn(
        "inline-flex",
        (props.label || props.description) && "items-start gap-2.5",
        props.placement === "end" && "w-full flex-row-reverse justify-between",
      )}
      checked={checked()}
      onChange={change}
      validationState={props.invalid ? "invalid" : undefined}
      readOnly={props.readOnly}
      {...rest}
      ref={(el: HTMLElement) => el.addEventListener("click", onClickCapture, { capture: true })}
    >
      <KSwitch.Input
        class="peer"
        aria-label={props["aria-label"]}
        aria-labelledby={props["aria-labelledby"]}
        aria-describedby={props["aria-describedby"]}
        aria-busy={pending() ? "true" : undefined}
      />
      <KSwitch.Control
        ref={(el: HTMLDivElement) => (control = el)}
        data-slot="switch"
        // Kobalte toggles on click. A wrapping label would also activate the input.
        onClick={(event) => {
          if (event.currentTarget.closest("label")) event.preventDefault();
        }}
        data-size={size()}
        data-pending={pending() ? "" : undefined}
        class={cn(switchVariants({ size: size() }), props.class)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finish}
        onPointerCancel={finish}
      >
        <Show when={props.icons}>
          <span
            aria-hidden="true"
            data-slot="switch-icons"
            class="pointer-events-none absolute inset-0 flex items-center justify-between px-[calc((var(--switch-h)-0.625rem)/2)] text-primary-foreground [&_svg]:size-2.5"
          >
            <CheckIcon
              weight="bold"
              class="opacity-0 transition-opacity duration-200 group-data-[drag=off]/switch:opacity-0 group-data-[drag=on]/switch:opacity-100 group-[:not([data-dragging])[data-checked]]/switch:opacity-100"
            />
            <span class="size-2 rounded-full opacity-100 inset-ring-[1.5px] inset-ring-muted-foreground transition-opacity duration-200 group-data-[drag=off]/switch:opacity-100 group-data-[drag=on]/switch:opacity-0 group-[:not([data-dragging])[data-checked]]/switch:opacity-0" />
          </span>
        </Show>
        <KSwitch.Thumb
          data-slot="switch-thumb"
          class={cn(
            "pointer-events-none relative z-1 flex h-(--switch-thumb) w-[calc(var(--switch-thumb)+var(--switch-stretch))] translate-x-[calc(var(--switch-x)*var(--switch-dir))] items-center justify-center rounded-full bg-background shadow-raised transition-[translate,width] duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)] group-data-dragging/switch:transition-none motion-reduce:transition-none",
            "dark:bg-foreground dark:group-data-[drag=off]/switch:bg-foreground dark:group-data-[drag=on]/switch:bg-primary-foreground dark:group-[:not([data-dragging])[data-checked]]/switch:bg-primary-foreground",
            "forced-colors:border forced-colors:bg-[CanvasText]",
          )}
        >
          <Show when={pending() && slow()}>
            <LoaderIcon class="size-[calc(var(--switch-thumb)-0.375rem)] animate-spin text-muted-foreground motion-reduce:animate-none dark:text-background/70 dark:group-data-checked/switch:text-muted-foreground" />
          </Show>
        </KSwitch.Thumb>
      </KSwitch.Control>
      <Show when={props.label || props.description}>
        <span data-slot="switch-text" class="flex min-w-0 flex-col gap-0.5">
          <Show when={props.label}>
            <KSwitch.Label class="cursor-pointer text-ui leading-tight font-medium select-none data-disabled:cursor-not-allowed data-disabled:text-muted-foreground">
              {props.label}
            </KSwitch.Label>
          </Show>
          <Show when={props.description}>
            <KSwitch.Description class="text-ui-sm leading-snug text-muted-foreground">{props.description}</KSwitch.Description>
          </Show>
        </span>
      </Show>
    </KSwitch>
  );
}
