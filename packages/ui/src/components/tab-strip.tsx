import type { JSX } from "@solidjs/web";
import { createContext, createSignal, omit, onSettled, Show, useContext } from "solid-js";
import { animate } from "motion";
import { XIcon } from "../icons";
import { cn } from "../lib/utils";
import { reducedMotion, SPRING_THUMB } from "../lib/motion";
import { useLocale } from "./locale-provider";

/*
 * Horizontal tab bar for documents and panels: closable, reorderable, scrolls sideways with faded
 * edges when it overflows. Arrow keys move between tabs; Home / End jump to the ends.
 *
 *   <TabStrip value={tab()} onValueChange={setTab} onClose={close} order={order()} onReorder={setOrder}>
 *     <For each={order()}>{(id) => <TabStripItem value={id}>{titles[id]}</TabStripItem>}</For>
 *   </TabStrip>
 *
 * shortcut: reordering uses native drag and drop (fine pointers) plus Alt+Arrow on a focused tab;
 * the other tabs jump rather than slide aside. Upgrade to a pointer-driven sortable if dragging
 * becomes a primary interaction. Truncated labels show their full text in a native `title`.
 */

export type TabStripVariant = "default" | "pill";

type TabStripContextValue = {
  readonly value: string | null;
  readonly variant: TabStripVariant;
  readonly reorderable: boolean;
  readonly canClose: boolean;
  select: (value: string) => void;
  close: (value: string) => void;
  move: (value: string, to: string | number) => void;
  /** Focus the selected tab, as after a keyboard close removed the focused one. */
  focusSelected: () => void;
};

const TabStripContext = createContext<TabStripContextValue | null>(null);

function useTabStrip() {
  const ctx = useContext(TabStripContext);
  if (!ctx) throw new Error("TabStripItem must be used inside <TabStrip>");
  return ctx;
}

export type TabStripProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange" | "onClose"> & {
  /** Selected tab. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  /**
   * Tab order, by value. Pass it with `onReorder` to let people drag tabs sideways (fine pointers
   * only: on touch screens a swipe scrolls the strip) or move them with Alt+Arrow. Render the
   * children in this order.
   */
  order?: string[];
  onReorder?: (order: string[]) => void;
  /** Called by a tab's close button, middle click, or ⌫ / Delete on a focused tab. */
  onClose?: (value: string) => void;
  /** `default`: flat tabs on the window band (document tabs). `pill`: a soft fill for the selected tab (panel tabs). */
  variant?: TabStripVariant;
  /** Content pinned after the scrolling tabs (a new-tab button, panel actions). */
  actions?: JSX.Element;
};

export function TabStrip(props: TabStripProps) {
  const rest = omit(props, "value", "defaultValue", "onValueChange", "order", "onReorder", "onClose", "variant", "actions", "class", "children", "aria-label");
  const [inner, setInner] = createSignal<string | null>(props.defaultValue ?? null);
  const [coarse, setCoarse] = createSignal(false);
  const [edges, setEdges] = createSignal({ start: false, end: false });
  const value = () => (props.value !== undefined ? props.value : inner());
  const variant = () => props.variant ?? "default";
  let scroller!: HTMLDivElement;
  let list!: HTMLDivElement;
  let chip!: HTMLSpanElement;

  const select = (next: string) => {
    if (props.value === undefined) setInner(next);
    props.onValueChange?.(next);
  };
  const move = (from: string, to: string | number) => {
    const order = props.order;
    if (!order || !props.onReorder) return;
    const next = order.filter((v) => v !== from);
    const at = typeof to === "number" ? to : next.indexOf(to) + (order.indexOf(to) > order.indexOf(from) ? 1 : 0);
    next.splice(Math.max(0, Math.min(next.length, at)), 0, from);
    if (next.join("\u0000") !== order.join("\u0000")) props.onReorder(next);
  };

  onSettled(() => {
    // Fade an edge only while there is more to scroll to on that side.
    const measure = () => {
      const start = scroller.scrollLeft > 1;
      const end = scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 1;
      const e = edges();
      if (e.start !== start || e.end !== end) setEdges({ start, end });
    };
    // The selected tab's chip glides to it; layout changes snap.
    let shown = false;
    let lastSelected: Element | null = null;
    const place = () => {
      const tab = list.querySelector<HTMLElement>('[data-slot="tab-strip-item"][data-selected]');
      if (!tab) {
        chip.style.opacity = "0";
        shown = false;
        return;
      }
      const to = { x: tab.offsetLeft, width: tab.offsetWidth };
      const glide = shown && tab !== lastSelected && !reducedMotion();
      lastSelected = tab;
      chip.style.height = `${tab.offsetHeight}px`;
      chip.style.top = `${tab.offsetTop}px`;
      chip.style.opacity = "1";
      if (glide) void animate(chip, { x: to.x, width: `${to.width}px` }, SPRING_THUMB);
      else void animate(chip, { x: to.x, width: `${to.width}px` }, { duration: 0 });
      shown = true;
      // Keep the selected tab in view, scrolling only the strip.
      const l = tab.offsetLeft;
      if (l < scroller.scrollLeft) scroller.scrollLeft = l - 8;
      else if (l + tab.offsetWidth > scroller.scrollLeft + scroller.clientWidth) scroller.scrollLeft = l + tab.offsetWidth - scroller.clientWidth + 8;
    };
    measure();
    place();
    const ro = new ResizeObserver(() => {
      measure();
      lastSelected = null;
      place();
    });
    ro.observe(scroller);
    ro.observe(list);
    const mo = new MutationObserver(place);
    mo.observe(list, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-selected"] });
    scroller.addEventListener("scroll", measure, { passive: true });
    // On touch screens a sideways swipe scrolls the strip, so dragging to reorder is off there.
    const mq = window.matchMedia("(pointer: coarse)");
    const onMq = () => setCoarse(mq.matches);
    onMq();
    mq.addEventListener("change", onMq);
    return () => {
      ro.disconnect();
      mo.disconnect();
      scroller.removeEventListener("scroll", measure);
      mq.removeEventListener("change", onMq);
    };
  });

  const mask = () => {
    const e = edges();
    return e.start || e.end
      ? `linear-gradient(to right, ${e.start ? "transparent" : "black"}, black 16px, black calc(100% - 16px), ${e.end ? "transparent" : "black"})`
      : undefined;
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const tabs = [...list.querySelectorAll<HTMLElement>('[role="tab"]')];
    const i = tabs.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    const current = tabs[i]!.dataset.value!;
    if (e.altKey && (e.key === "ArrowRight" || e.key === "ArrowLeft") && props.order && props.onReorder) {
      e.preventDefault();
      const at = props.order.indexOf(current) + (e.key === "ArrowRight" ? 1 : -1);
      move(current, at);
      requestAnimationFrame(() => list.querySelector<HTMLElement>(`[role="tab"][data-value="${CSS.escape(current)}"]`)?.focus());
      return;
    }
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    if (next >= 0) {
      e.preventDefault();
      tabs[next]!.focus();
      const v = tabs[next]!.dataset.value;
      if (v) select(v);
    }
  };

  const ctx: TabStripContextValue = {
    get value() {
      return value();
    },
    get variant() {
      return variant();
    },
    get reorderable() {
      return !!(props.order && props.onReorder) && !coarse();
    },
    get canClose() {
      return !!props.onClose;
    },
    select,
    close: (v) => props.onClose?.(v),
    move,
    focusSelected: () =>
      requestAnimationFrame(() => {
        if (!list.contains(document.activeElement)) list.querySelector<HTMLElement>('[role="tab"][tabindex="0"]')?.focus();
      }),
  };

  return (
    <TabStripContext value={ctx}>
      <div data-slot="tab-strip" data-variant={variant()} class={cn("flex min-w-0 items-center gap-1", props.class)} {...rest}>
        <div
          ref={scroller}
          style={{ "mask-image": mask(), "-webkit-mask-image": mask() }}
          class="min-w-0 flex-1 overflow-x-auto overscroll-x-contain p-px scrollbar-none"
        >
          {/* `w-max`: the list wraps every tab, so the scroller's 1px padding keeps the last ring unclipped. */}
          <div
            ref={list}
            role="tablist"
            aria-label={props["aria-label"]}
            onKeyDown={onKeyDown}
            class={cn("relative isolate flex w-max items-center", variant() === "pill" ? "gap-1" : "gap-0.5")}
          >
            <span
              ref={chip}
              aria-hidden="true"
              data-slot="tab-strip-chip"
              class={cn(
                "pointer-events-none absolute left-0 -z-10 opacity-0",
                variant() === "default" ? "frame-inner frame-inset-1 bg-card" : "rounded-full bg-foreground",
              )}
            />
            {props.children}
          </div>
        </div>
        <Show when={props.actions}>
          <div data-slot="tab-strip-actions" class="flex shrink-0 items-center gap-0.5 [&>[data-slot=button]]:rounded-inner">
            {props.actions}
          </div>
        </Show>
      </div>
    </TabStripContext>
  );
}

export type TabStripItemProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "onDrag" | "onDragStart" | "onDragEnd"> & {
  value: string;
  /** Leading glyph (file icon, terminal icon). */
  icon?: JSX.Element;
  /** Show the close button (on hover, always on the selected tab). Defaults to whether `onClose` is set on the strip. */
  closable?: boolean;
  /** Dot after the label: unsaved changes or new activity. */
  indicator?: boolean;
  disabled?: boolean;
  /** Full text shown on hover. Defaults to the label when it is text; `false` turns it off. */
  hint?: string | false;
};

export function TabStripItem(props: TabStripItemProps) {
  const locale = useLocale();
  const ctx = useTabStrip();
  const rest = omit(props, "value", "icon", "closable", "indicator", "disabled", "hint", "class", "children");
  const selected = () => ctx.value === props.value;
  const canClose = () => (props.closable ?? ctx.canClose) && ctx.canClose;
  const [dragOver, setDragOver] = createSignal(false);
  let label!: HTMLSpanElement;

  return (
    <div
      data-slot="tab-strip-item"
      data-selected={selected() ? "" : undefined}
      data-disabled={props.disabled ? "" : undefined}
      data-drag-over={dragOver() ? "" : undefined}
      draggable={ctx.reorderable && !props.disabled ? "true" : undefined}
      onDragStart={(e) => {
        e.dataTransfer?.setData("application/x-tab-strip", props.value);
        if (e.dataTransfer) e.dataTransfer.effectAllowed = "move";
      }}
      onDragOver={(e) => {
        if (!ctx.reorderable || !e.dataTransfer?.types.includes("application/x-tab-strip")) return;
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        setDragOver(false);
        const from = e.dataTransfer?.getData("application/x-tab-strip");
        if (!from || from === props.value) return;
        e.preventDefault();
        ctx.move(from, props.value);
      }}
      onClick={() => !props.disabled && ctx.select(props.value)}
      onAuxClick={(e) => {
        if (e.button === 1 && canClose()) {
          e.preventDefault();
          ctx.close(props.value);
        }
      }}
      class={cn(
        "group/tab relative flex h-7.5 max-w-44 min-w-0 shrink-0 cursor-default items-center gap-1.5 px-2.5 text-ui text-muted-foreground transition-colors duration-instant select-none pointer-coarse:h-8 hover:text-foreground focus-key-within:focus-border data-disabled:pointer-events-none data-disabled:opacity-64 data-drag-over:ring-1 data-drag-over:ring-border",
        ctx.variant === "default"
          ? "frame-inner frame-inset-1 data-selected:text-foreground hover:not-data-selected:bg-foreground/5"
          : "rounded-full data-selected:text-background hover:not-data-selected:bg-secondary",
        props.class,
      )}
      {...rest}
    >
      <span
        role="tab"
        tabindex={selected() ? 0 : -1}
        aria-selected={selected() ? "true" : "false"}
        aria-disabled={props.disabled ? "true" : undefined}
        data-value={props.value}
        class="flex min-w-0 flex-1 items-center gap-1.5 outline-none"
        onKeyDown={(e) => {
          if ((e.key === "Delete" || e.key === "Backspace") && canClose()) {
            e.preventDefault();
            ctx.close(props.value);
            ctx.focusSelected();
          } else if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            ctx.select(props.value);
          }
        }}
      >
        <Show when={props.icon}>
          <span class="flex size-4 shrink-0 items-center justify-center opacity-70 group-data-selected/tab:opacity-100 [&_svg]:size-3.5">{props.icon}</span>
        </Show>
        <span
          ref={label}
          class="min-w-0 flex-1 truncate"
          onPointerEnter={() => {
            // The full text, only while the label is cut off.
            const text = props.hint === false ? undefined : (props.hint ?? label.textContent ?? undefined);
            label.title = text && label.scrollWidth > label.clientWidth ? text : "";
          }}
        >
          {props.children}
        </span>
        <Show when={props.indicator}>
          <span role="img" aria-label={locale.labels.hasChanges} class="size-1.5 shrink-0 rounded-full bg-foreground/70" />
        </Show>
      </span>
      <Show when={canClose()}>
        <button
          type="button"
          tabindex={-1}
          aria-label={locale.labels.closeTab}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            ctx.close(props.value);
          }}
          class={cn(
            "relative -me-1 flex size-4.5 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground opacity-0 transition-[opacity,background-color,color] duration-instant after:absolute after:-inset-[3px] pointer-coarse:size-6 group-hover/tab:opacity-100 group-focus-within/tab:opacity-100 hover:bg-foreground/8 hover:text-foreground",
            selected() && "opacity-100",
          )}
        >
          <XIcon class="size-3" />
        </button>
      </Show>
    </div>
  );
}
