import type { JSX } from "@solidjs/web";
import { Switch as KSwitch } from "@kobalte/core/switch";
import { Show, createContext, createSignal, omit, onCleanup, untrack, useContext } from "solid-js";
import { cva } from "class-variance-authority";
import { useControlSize, type ControlSize } from "@ashlar-ui/core/control-size";
import { CheckIcon, LoaderIcon } from "../icons";
import { cn, type KobalteAttrs } from "../lib/utils";

/*
 * Toggle control: pill track and thumb with press stretch, horizontal pointer dragging,
 * optional track glyphs, and optimistic async saves.
 */
export const switchVariants = cva(
  [
    "group/switch relative inline-flex h-(--switch-h) w-(--switch-w) shrink-0 cursor-pointer items-center rounded-full p-0.5 outline-none select-none",
    "bg-foreground/20 dark:bg-foreground/25 transition-[background-color,box-shadow] duration-250 ease-[ease] motion-reduce:transition-none",
    "[--switch-dir:1] [--switch-x:0px] rtl:[--switch-dir:-1]",
    "after:absolute after:-inset-1.5 pointer-coarse:after:-inset-3",
    "peer-focus-key:focus-border",
    // On, the track is a solid fill, so focus is an inner border 2px in, in the thumb colour.
    "[--focus-border-solid:var(--switch-on-fg)] data-checked:focus-gap-primary peer-focus-key:data-checked:focus-border-solid",
    "data-invalid:ring-2 data-invalid:ring-destructive/30",
    "data-dragging:[--switch-x:var(--switch-drag)]",
    "data-[drag=off]:bg-foreground/20 dark:data-[drag=off]:bg-foreground/25",
    "data-[drag=on]:bg-(--switch-on) dark:data-[drag=on]:bg-(--switch-on)",
    "[&:not([data-dragging])[data-checked]]:bg-(--switch-on) dark:[&:not([data-dragging])[data-checked]]:bg-(--switch-on)",
    "[&:not([data-dragging])[data-checked]]:[--switch-x:calc(var(--switch-w)-var(--switch-thumb-w)-4px)]",
    "data-pending:cursor-progress data-readonly:cursor-default",
    "data-disabled:cursor-not-allowed data-disabled:opacity-64",
    "forced-colors:border forced-colors:data-checked:bg-[Highlight]",
  ],
  {
    variants: {
      size: {
        sm: "[--switch-h:1rem] [--switch-thumb:0.75rem] [--switch-thumb-w:1.03125rem] [--switch-w:2rem]",
        default: "[--switch-h:1.25rem] [--switch-thumb:1rem] [--switch-thumb-w:1.375rem] [--switch-w:2.5rem]",
        lg: "[--switch-h:1.5rem] [--switch-thumb:1.25rem] [--switch-thumb-w:1.71875rem] [--switch-w:3rem]",
      },
      color: {
        primary: "[--switch-on:var(--primary)] [--switch-on-fg:var(--primary-foreground)]",
        success: "[--switch-on:var(--success)] [--switch-on-fg:var(--success-foreground)]",
        info: "[--switch-on:var(--info)] [--switch-on-fg:var(--info-foreground)]",
        warning: "[--switch-on:var(--warning)] [--switch-on-fg:var(--warning-foreground)]",
        destructive: "[--switch-on:var(--destructive)] [--switch-on-fg:var(--destructive-foreground)]",
      },
    },
    defaultVariants: { size: "default", color: "primary" },
  },
);

export type SwitchSize = "sm" | "default" | "lg";
export type SwitchColor = "primary" | "success" | "info" | "warning" | "destructive";

type SwitchRenderProps = { readonly checked: boolean };

type SwitchCtx = {
  size: () => SwitchSize;
  color: () => SwitchColor;
  checked: () => boolean;
  pending: () => boolean;
  slow: () => boolean;
  icons: () => boolean;
  setControl: (el: HTMLDivElement) => void;
  onPointerDown: (e: PointerEvent) => void;
  onPointerMove: (e: PointerEvent) => void;
  finish: (e: PointerEvent) => void;
};

const SwitchContext = createContext<SwitchCtx | null>(null);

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
  /** Checked track color. Default `"primary"`. */
  color?: SwitchColor;
  /** Show check and off-ring glyphs inside the track. */
  icons?: boolean;
  /** Render an icon inside the sliding thumb (receives the checked state when passed a function). */
  thumbIcon?: JSX.Element | ((checked: boolean) => JSX.Element);
  class?: string;
  /** Custom compound composition (`SwitchControl`, `SwitchThumb`, `SwitchIcon`, `SwitchLabel`, `SwitchDescription`). */
  children?: JSX.Element | ((state: SwitchRenderProps) => JSX.Element);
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

  const rest = omit(props, "checked", "defaultChecked", "onChange", "size", "color", "icons", "thumbIcon", "children", "class", "invalid", "readOnly", "aria-label", "aria-labelledby", "aria-describedby");
  const color = () => props.color ?? "primary";

  const ctx: SwitchCtx = {
    size,
    color,
    checked,
    pending,
    slow,
    icons: () => !!props.icons,
    setControl: (el) => {
      control = el;
    },
    onPointerDown,
    onPointerMove,
    finish,
  };

  return (
    <SwitchContext value={ctx}>
      <KSwitch
        data-slot="switch-root"
        class={cn(
          "inline-flex items-center",
          (props.label || props.description || props.children) && "gap-2.5",
          (props.label || props.description) && "items-start",
          props.placement === "end" && "w-full flex-row-reverse justify-between",
          props.children && props.class,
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
        <Show
          when={props.children}
          fallback={
            <>
              <SwitchControl class={props.class}>
                <SwitchThumb>
                  <Show when={props.thumbIcon}>
                    <SwitchIcon>
                      {typeof props.thumbIcon === "function" ? props.thumbIcon(checked()) : props.thumbIcon}
                    </SwitchIcon>
                  </Show>
                </SwitchThumb>
              </SwitchControl>
              <Show when={props.label || props.description}>
                <span data-slot="switch-text" class="flex min-w-0 flex-col gap-0.5">
                  <Show when={props.label}>
                    <SwitchLabel>{props.label}</SwitchLabel>
                  </Show>
                  <Show when={props.description}>
                    <SwitchDescription>{props.description}</SwitchDescription>
                  </Show>
                </span>
              </Show>
            </>
          }
        >
          {typeof props.children === "function"
            ? untrack(() =>
                (props.children as (state: SwitchRenderProps) => JSX.Element)({
                  get checked() {
                    return checked();
                  },
                }),
              )
            : props.children}
        </Show>
      </KSwitch>
    </SwitchContext>
  );
}

export type SwitchControlProps = KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>> & {
  size?: SwitchSize;
  color?: SwitchColor;
};

/** The pill track of a compound Switch. */
export function SwitchControl(props: SwitchControlProps) {
  const ctx = useContext(SwitchContext);
  const rest = omit(props, "class", "size", "color", "children");
  const size = () => props.size ?? ctx?.size() ?? "default";
  const color = () => props.color ?? ctx?.color() ?? "primary";
  return (
    <KSwitch.Control
      ref={(el: HTMLDivElement) => ctx?.setControl(el)}
      data-slot="switch"
      onClick={(event) => {
        if (event.currentTarget.closest("label")) event.preventDefault();
      }}
      data-size={size()}
      data-color={color()}
      data-pending={ctx?.pending() ? "" : undefined}
      class={cn(switchVariants({ size: size(), color: color() }), props.class)}
      onPointerDown={ctx?.onPointerDown}
      onPointerMove={ctx?.onPointerMove}
      onPointerUp={ctx?.finish}
      onPointerCancel={ctx?.finish}
      {...rest}
    >
      <Show when={ctx?.icons()}>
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
      {props.children}
    </KSwitch.Control>
  );
}

/** The sliding circular knob inside SwitchControl. */
export function SwitchThumb(props: KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>>) {
  const ctx = useContext(SwitchContext);
  const rest = omit(props, "class", "children");
  return (
    <KSwitch.Thumb
      data-slot="switch-thumb"
      class={cn(
        "pointer-events-none relative z-1 flex h-(--switch-thumb) w-(--switch-thumb-w) translate-x-[calc(var(--switch-x)*var(--switch-dir))] items-center justify-center rounded-full bg-white text-black shadow-raised [transition:translate_300ms_var(--ease-drawer),background-color_200ms_ease-out,color_200ms_ease-out] group-data-dragging/switch:transition-none motion-reduce:transition-none",
        // On, the thumb takes the colour's foreground and its icon takes the track colour.
        "group-data-[drag=on]/switch:bg-(--switch-on-fg) group-data-[drag=on]/switch:text-(--switch-on) group-[:not([data-dragging])[data-checked]]/switch:bg-(--switch-on-fg) group-[:not([data-dragging])[data-checked]]/switch:text-(--switch-on)",
        "forced-colors:border forced-colors:bg-[CanvasText]",
        props.class,
      )}
      {...rest}
    >
      <Show when={ctx?.pending() && ctx?.slow()} fallback={props.children}>
        <LoaderIcon class="size-[calc(var(--switch-thumb)-0.375rem)] animate-spin opacity-60 motion-reduce:animate-none" />
      </Show>
    </KSwitch.Thumb>
  );
}

/** Centered icon inside SwitchThumb with automatic contrast and subtle state transition. */
export function SwitchIcon(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class", "children");
  return (
    <span
      aria-hidden="true"
      data-slot="switch-thumb-icon"
      class={cn(
        "grid place-items-center [&_svg]:size-[calc(var(--switch-thumb)-0.375rem)]",
        props.class,
      )}
      {...rest}
    >
      {props.children}
    </span>
  );
}

export function SwitchLabel(props: KobalteAttrs<JSX.HTMLAttributes<HTMLLabelElement>>) {
  const rest = omit(props, "class");
  return (
    <KSwitch.Label
      class={cn(
        "cursor-pointer text-ui leading-tight font-medium select-none data-disabled:cursor-not-allowed data-disabled:text-muted-foreground",
        props.class,
      )}
      {...rest}
    />
  );
}

export function SwitchDescription(props: KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>>) {
  const rest = omit(props, "class");
  return (
    <KSwitch.Description
      class={cn("text-ui-sm leading-snug text-muted-foreground", props.class)}
      {...rest}
    />
  );
}
