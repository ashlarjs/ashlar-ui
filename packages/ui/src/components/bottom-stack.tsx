import { Portal, type JSX } from "@solidjs/web";
import { Show, createContext, createSignal, omit, onCleanup, onSettled, useContext, type Accessor } from "solid-js";
import { DURATION, EASE_OUT, reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";

/*
 * One fixed column at the bottom of the viewport, so bars and cards pinned there (a consent card, a
 * media bar, your own) stack instead of covering each other. Items portal into it; a higher `order`
 * sits closer to the bottom edge. The column keeps clear of the home indicator (safe-area inset).
 *
 * The column publishes the height it covers as `--bottom-overlay-offset` on <html> (0 when empty).
 * Overlays that stay outside it, such as toasts or a floating button, lift above it with
 * `bottom: calc(var(--bottom-overlay-offset, 0px) + 1rem)`.
 *
 * Without a <BottomStack> the first item creates the column on <body> and removes it when the last
 * one leaves. Mount <BottomStack /> once to place it yourself, for example above a tab bar. Items
 * rendered inside a <BottomStack> always join that one; give it `class="absolute"` to keep a
 * stack inside a positioned container (a preview), which then gets the offset property instead.
 */

/** The custom property on <html> that holds the stack's height. */
export const BOTTOM_OVERLAY_OFFSET = "--bottom-overlay-offset";

const bottomStackClass =
  "pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center gap-2 px-3 pt-3 pb-[max(--spacing(3),env(safe-area-inset-bottom))] empty:hidden *:pointer-events-auto sm:px-4 sm:pt-4 sm:pb-[max(--spacing(4),env(safe-area-inset-bottom))] print:hidden";

// Which element items outside any <BottomStack> portal into: the last fixed one mounted, else one created on demand.
const placedHosts: HTMLElement[] = [];
let autoHost: HTMLElement | null = null;
let stopAutoTracking: (() => void) | null = null;
let itemCount = 0;
const [sharedHost, setSharedHost] = createSignal<HTMLElement | null>(null);

function sync() {
  const wantAuto = itemCount > 0 && placedHosts.length === 0;
  if (wantAuto && !autoHost) {
    autoHost = document.createElement("div");
    autoHost.setAttribute("data-slot", "bottom-stack");
    autoHost.className = bottomStackClass;
    document.body.appendChild(autoHost);
    stopAutoTracking = trackOffset(autoHost);
  } else if (!wantAuto && autoHost) {
    stopAutoTracking?.();
    autoHost.remove();
    autoHost = null;
  }
  setSharedHost(placedHosts[placedHosts.length - 1] ?? autoHost);
}

/** Writes the height the stack covers to <html>, or to the container of a stack that is not fixed to the viewport. */
function trackOffset(host: HTMLElement) {
  const root = getComputedStyle(host).position === "fixed" ? document.documentElement : host.parentElement;
  if (!root) return () => {};
  const write = () => {
    const items = [...host.children].some((c) => !c.hasAttribute(GHOST));
    const covered = items ? host.getBoundingClientRect().height - parseFloat(getComputedStyle(host).paddingTop) : 0;
    if (covered > 0) root.style.setProperty(BOTTOM_OVERLAY_OFFSET, `${Math.round(covered)}px`);
    else root.style.removeProperty(BOTTOM_OVERLAY_OFFSET);
  };
  write();
  const glide = glideItems(host);
  const resize = new ResizeObserver(() => {
    write();
    glide.record();
  });
  resize.observe(host);
  // Items coming and going change the child count before any size change is reported.
  const mutations = new MutationObserver((records) => {
    write();
    glide.shift(records);
  });
  mutations.observe(host, { childList: true });
  return () => {
    resize.disconnect();
    mutations.disconnect();
    root.style.removeProperty(BOTTOM_OVERLAY_OFFSET);
  };
}

/** Marks the stand-in an item leaves behind while it fades out; it is not an item. */
const GHOST = "data-bottom-stack-ghost";

/**
 * When an item joins or leaves, the others glide to their new places instead of jumping (FLIP). Each
 * item's resting box is remembered without any glide's transform, measured against the column's
 * container (the viewport for the fixed column), so a glide can pick up mid-flight.
 *
 * An item removed outright (a `<Show>` turning false) fades out from where it was: a frozen copy is
 * left in its place for the exit. Items that animate their own exit (`data-leaving`) are left alone.
 */
function glideItems(host: HTMLElement) {
  type Box = { top: number; left: number; width: number };
  let boxes = new WeakMap<Element, Box>();
  const fixed = () => getComputedStyle(host).position === "fixed";
  const origin = () => {
    if (fixed()) return { top: 0, left: 0 };
    const r = host.parentElement?.getBoundingClientRect();
    return { top: r?.top ?? 0, left: r?.left ?? 0 };
  };
  const lift = (el: HTMLElement) => new DOMMatrix(getComputedStyle(el).transform).m42;
  const items = () => [...host.children].filter((el): el is HTMLElement => el instanceof HTMLElement && !el.hasAttribute(GHOST));
  const record = () => {
    boxes = new WeakMap();
    const o = origin();
    for (const el of items()) {
      const r = el.getBoundingClientRect();
      boxes.set(el, { top: r.top - lift(el) - o.top, left: r.left - o.left, width: r.width });
    }
  };
  const fadeOut = (el: HTMLElement, box: Box) => {
    if (el.matches("[data-leaving]") || el.querySelector("[data-leaving]")) return;
    const o = origin();
    const h = host.getBoundingClientRect();
    const ghost = el.cloneNode(true) as HTMLElement;
    ghost.setAttribute(GHOST, "");
    ghost.setAttribute("aria-hidden", "true");
    ghost.inert = true;
    // A copy, not the live item: its own entry animations must not play again.
    for (const node of [ghost, ...ghost.querySelectorAll<HTMLElement>("*")]) {
      node.style.animation = "none";
      node.style.transition = "none";
    }
    Object.assign(ghost.style, {
      position: "absolute",
      margin: "0",
      top: `${box.top + o.top - h.top}px`,
      left: `${box.left + o.left - h.left}px`,
      width: `${box.width}px`,
      pointerEvents: "none",
    });
    host.appendChild(ghost);
    const exit = ghost.animate(
      [
        { opacity: 1, transform: "none", filter: "blur(0px)" },
        { opacity: 0, transform: "translateY(6px) scale(0.97)", filter: "blur(2px)" },
      ],
      { duration: DURATION.quick * 1000, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" },
    );
    exit.onfinish = exit.oncancel = () => ghost.remove();
  };
  // Runs from a MutationObserver: after the DOM changed, before the frame is painted.
  const shift = (records: MutationRecord[] = []) => {
    const still = reducedMotion();
    if (!still) {
      for (const rec of records)
        for (const node of rec.removedNodes) {
          if (!(node instanceof HTMLElement) || node.hasAttribute(GHOST)) continue;
          const box = boxes.get(node);
          if (box) fadeOut(node, box);
        }
    }
    const o = origin();
    for (const el of items()) {
      const before = boxes.get(el)?.top;
      if (before === undefined || still) continue;
      const shown = el.getBoundingClientRect().top - o.top;
      const running = el.getAnimations().find((a) => a.id === "bottom-stack-glide");
      const offset = running ? lift(el) : 0;
      running?.cancel();
      const delta = before + offset - (shown - offset);
      if (Math.abs(delta) < 0.5) continue;
      el.animate([{ transform: `translateY(${delta}px)` }, { transform: "none" }], {
        id: "bottom-stack-glide",
        duration: DURATION.calm * 1000,
        easing: `cubic-bezier(${EASE_OUT.join(",")})`,
      });
    }
    record();
  };
  record();
  return { record, shift };
}

// The enclosing <BottomStack>'s element: undefined outside one, null until it has mounted.
const BottomStackContext = createContext<Accessor<HTMLElement | null> | undefined>(undefined);

/** The column, placed by you. Optional: items create one on <body> when none is mounted. */
export function BottomStack(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  const [host, setHost] = createSignal<HTMLElement | null>(null);
  let el!: HTMLDivElement;
  onSettled(() => {
    setHost(el);
    const global = getComputedStyle(el).position === "fixed";
    if (global) {
      placedHosts.push(el);
      sync();
    }
    const stop = trackOffset(el);
    return () => {
      stop();
      if (global) {
        placedHosts.splice(placedHosts.indexOf(el), 1);
        sync();
      }
    };
  });
  return (
    <div ref={el} data-slot="bottom-stack" class={cn(bottomStackClass, props.class)} {...rest}>
      <BottomStackContext value={host}>{props.children}</BottomStackContext>
    </div>
  );
}

export type BottomStackItemProps = JSX.HTMLAttributes<HTMLDivElement> & {
  /** Position in the stack; higher sits closer to the bottom edge. Default 0. */
  order?: number;
};

/** Puts its children in the bottom stack. Renders nothing on the server. */
export function BottomStackItem(props: BottomStackItemProps) {
  const scoped = useContext(BottomStackContext);
  const inside = scoped !== undefined;
  const rest = omit(props, "class", "order", "style");
  const host = () => (inside ? scoped!() : sharedHost());
  // Only items outside a <BottomStack> need the shared column.
  onSettled(() => {
    if (inside) return;
    itemCount++;
    sync();
  });
  onCleanup(() => {
    if (inside) return;
    itemCount--;
    sync();
  });
  return (
    <Show when={host()} keyed>
      {(h) => (
        <Portal mount={h}>
          <div
            data-slot="bottom-stack-item"
            style={{ order: props.order ?? 0, ...(typeof props.style === "object" ? props.style : {}) }}
            class={cn("flex max-w-full justify-center", props.class)}
            {...rest}
          />
        </Portal>
      )}
    </Show>
  );
}
