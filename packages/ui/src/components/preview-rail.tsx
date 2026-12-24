import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, For, omit, Show } from "solid-js";
import { animate } from "motion";
import { cn } from "../lib/utils";
import { reducedMotion, SPRING_PANEL, SPRING_THUMB } from "../lib/motion";
import { useLabels } from "./locale-provider";

/*
 * A navigation rail of compact ticks. Pointing at the rail grows the ticks into a pyramid around the
 * one under the pointer (neighbours step down in size), and a preview card glides alongside with
 * that destination's label and description. Keyboard focus drives the same highlight. On touch,
 * where there is no hover, the first tap on a link reveals its preview and a second tap follows it;
 * a tap outside clears it.
 *
 *   <PreviewRail items={[{ id: "intro", label: "Introduction", href: "#intro" }, …]} />
 */

export type PreviewRailItem = {
  id: string;
  label: string;
  description?: string;
  /** Small leading content in the default preview (icon, number). */
  icon?: JSX.Element;
  href?: string;
  target?: string;
  rel?: string;
  disabled?: boolean;
};

export type PreviewRailProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange" | "children"> & {
  items: PreviewRailItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string, item: PreviewRailItem) => void;
  orientation?: "vertical" | "horizontal";
  /** Which side of the rail the preview appears on. Default "end". */
  side?: "start" | "end";
  /** Custom preview contents. */
  renderPreview?: (item: PreviewRailItem) => JSX.Element;
  /** Show the preview card at all (ticks still form the pyramid). Default true. */
  preview?: boolean;
  /** Keep the selected tick tall while nothing is pointed at. Default true. */
  showActive?: boolean;
  /** Pitch between ticks, px. Default 22. */
  itemSize?: number;
  /** Length of a fully grown tick, px. Default 40. */
  tickLength?: number;
  /** Accessible name of the rail. Defaults to the locale's "Sections". */
  label?: string;
  railClass?: string;
  previewClass?: string;
  /** Content beside the rail (the sections it points to). */
  children?: JSX.Element;
};

/** Tick scale for the highlighted tick, its neighbours ±1 and ±2; the rest rest at REST. */
const PYRAMID = [1, 0.66, 0.44];
const REST = 0.28;

function DefaultPreview(props: { item: PreviewRailItem }) {
  return (
    <div class="flex items-start gap-2.5">
      <Show when={props.item.icon}>
        <span aria-hidden="true" class="mt-0.5 inline-flex shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0">
          {props.item.icon}
        </span>
      </Show>
      <div class="min-w-0">
        <p class="text-ui font-medium text-popover-foreground">{props.item.label}</p>
        <Show when={props.item.description}>
          <p class="mt-0.5 text-ui-xs text-muted-foreground">{props.item.description}</p>
        </Show>
      </div>
    </div>
  );
}

export function PreviewRail(props: PreviewRailProps) {
  const labels = useLabels("previewRail");
  const rest = omit(
    props,
    "items", "value", "defaultValue", "onValueChange", "orientation", "side", "renderPreview", "preview", "showActive",
    "itemSize", "tickLength", "label", "class", "railClass", "previewClass", "children",
  );
  let root!: HTMLDivElement;
  let card: HTMLDivElement | undefined;
  const [internal, setInternal] = createSignal(props.defaultValue ?? props.items[0]?.id ?? "");
  const [hovered, setHovered] = createSignal<string | null>(null);
  const [pinned, setPinned] = createSignal<string | null>(null);
  const [focused, setFocused] = createSignal<string | null>(null);
  let lastPointer = "mouse";

  const horizontal = () => props.orientation === "horizontal";
  const side = () => props.side ?? "end";
  const itemSize = () => props.itemSize ?? 22;
  const tickLength = () => props.tickLength ?? 40;
  const selected = createMemo(() => {
    const want = props.value ?? internal();
    return props.items.some((i) => i.id === want) ? want : (props.items[0]?.id ?? "");
  });
  const shown = () => hovered() ?? pinned() ?? focused();
  const lit = () => shown() ?? ((props.showActive ?? true) ? selected() : null);
  const litIndex = createMemo(() => props.items.findIndex((i) => i.id === lit()));
  const shownIndex = createMemo(() => props.items.findIndex((i) => i.id === shown()));
  const shownItem = () => props.items[shownIndex()];
  // The card keeps its last item while it fades out.
  const [lastItem, setLastItem] = createSignal<PreviewRailItem>();
  createEffect(shownItem, (item) => {
    if (item) setLastItem(item);
  });

  // A tap outside the rail clears a touch-pinned preview.
  createEffect(pinned, (p) => {
    if (p === null) return;
    const onDown = (e: PointerEvent) => {
      if (!root.contains(e.target as Node)) setPinned(null);
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  });

  // The card glides along the rail to the shown tick; it snaps there when it appears.
  let visible = false;
  createEffect(
    () => [shownIndex(), itemSize(), horizontal()] as const,
    ([index, size, h]) => {
      if (!card) return;
      if (index < 0) {
        visible = false;
        return;
      }
      const offset = index * size + size / 2;
      const to = h ? { x: offset } : { y: offset };
      if (!visible || reducedMotion()) {
        card.style.transform = h ? `translateX(${offset}px)` : `translateY(${offset}px)`;
        void animate(card, to, { duration: 0 });
      } else void animate(card, to, SPRING_PANEL);
      visible = true;
    },
  );

  const select = (item: PreviewRailItem) => {
    if (props.value === undefined) setInternal(item.id);
    props.onValueChange?.(item.id, item);
  };

  return (
    <div
      ref={root}
      data-slot="preview-rail"
      data-orientation={horizontal() ? "horizontal" : "vertical"}
      onFocusOut={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocused(null);
          setPinned(null);
        }
      }}
      class={cn("relative isolate flex", horizontal() ? "flex-col items-center" : "flex-row", props.class)}
      {...rest}
    >
      <div class={cn("relative", horizontal() ? "w-fit" : "h-fit self-center")}>
        <nav
          aria-label={props.label ?? labels().sections}
          data-slot="preview-rail-rail"
          onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(null)}
          class={cn("relative z-10 flex", horizontal() ? "flex-row items-end" : "flex-col", props.railClass)}
          style={horizontal() ? { height: `${tickLength() + 8}px` } : { width: `${tickLength() + 8}px` }}
        >
          <For each={props.items}>
            {(item, index) => {
              let tick!: HTMLSpanElement;
              const isLit = () => item.id === lit();
              const isSelected = () => item.id === selected();
              const scale = () => {
                const li = litIndex();
                return li < 0 ? REST : (PYRAMID[Math.abs(index() - li)] ?? REST);
              };
              let placed = false;
              createEffect(
                () => [scale(), horizontal()] as const,
                ([s, h]) => {
                  const to = h ? { scaleY: s } : { scaleX: s };
                  void animate(tick, to, !placed || reducedMotion() ? { duration: 0 } : SPRING_THUMB);
                  placed = true;
                },
              );
              const onClick = (e: MouseEvent) => {
                if (lastPointer === "touch" || lastPointer === "pen") {
                  // First tap on a link only reveals; the second follows it.
                  if (item.href && pinned() !== item.id) {
                    e.preventDefault();
                    setPinned(item.id);
                    return;
                  }
                  setPinned(item.id);
                }
                select(item);
              };
              const shared = () => ({
                "data-slot": "preview-rail-item",
                "data-highlighted": isLit() ? "" : undefined,
                "aria-label": item.label,
                "aria-current": isSelected() ? (item.href ? ("page" as const) : ("location" as const)) : undefined,
                style: horizontal() ? { width: `${itemSize()}px` } : { height: `${itemSize()}px` },
                class: cn(
                  "relative flex shrink-0 cursor-pointer rounded-md outline-none focus-key:focus-border",
                  horizontal() ? "h-full items-end justify-center pb-1" : "w-full items-center ps-1",
                  item.disabled && "pointer-events-none opacity-40",
                ),
                onPointerEnter: (e: PointerEvent) => {
                  lastPointer = e.pointerType;
                  if (e.pointerType === "mouse") setHovered(item.id);
                },
                onPointerDown: (e: PointerEvent) => {
                  lastPointer = e.pointerType;
                  setFocused(null);
                },
                onFocus: (e: FocusEvent) => {
                  if ((e.currentTarget as HTMLElement).matches(":focus-visible")) setFocused(item.id);
                },
                onKeyDown: () => {
                  lastPointer = "keyboard";
                },
                onClick,
              });
              const tickEl = (
                <span
                  ref={tick}
                  aria-hidden="true"
                  data-slot="preview-rail-tick"
                  style={horizontal() ? { height: `${tickLength()}px` } : { width: `${tickLength()}px` }}
                  class={cn(
                    "block rounded-full transition-colors duration-quick ease-ash",
                    horizontal() ? "w-0.75 origin-bottom" : "h-0.75 origin-left rtl:origin-right",
                    // The selected tick stays neutral: a stronger foreground, never an accent tint.
                    isLit() ? "bg-foreground" : isSelected() ? "bg-foreground/60" : "bg-muted-foreground/35 shadow-well",
                  )}
                />
              );
              return item.href ? (
                <a
                  {...shared()}
                  href={item.href}
                  target={item.target}
                  rel={item.rel ?? (item.target === "_blank" ? "noreferrer noopener" : undefined)}
                  aria-disabled={item.disabled ? "true" : undefined}
                  tabindex={item.disabled ? -1 : undefined}
                >
                  {tickEl}
                </a>
              ) : (
                <button type="button" disabled={item.disabled} {...shared()}>
                  {tickEl}
                </button>
              );
            }}
          </For>
        </nav>

        <Show when={props.preview ?? true}>
          <div
            aria-hidden="true"
            data-slot="preview-rail-preview"
            class={cn(
              "pointer-events-none absolute z-50",
              horizontal()
                ? side() === "start"
                  ? "bottom-full left-0 mb-2"
                  : "top-full left-0 mt-2"
                : side() === "start"
                  ? "end-full top-0 me-3"
                  : "start-full top-0 ms-3",
            )}
          >
            <div
              ref={card}
              data-state={shownItem() ? "open" : "closed"}
              class={cn(
                // Tailwind's translate is the CSS `translate` property, so it composes with the glide's transform.
                horizontal() ? "-translate-x-1/2" : "-translate-y-1/2",
                "w-64 overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-surface p-3 text-popover-foreground",
                "transition-[opacity,scale,filter] duration-standard ease-ash data-[state=closed]:scale-96 data-[state=closed]:opacity-0 data-[state=closed]:blur-xs data-[state=closed]:duration-quick data-[state=closed]:ease-exit",
                "motion-reduce:scale-100! motion-reduce:blur-none! motion-reduce:transition-opacity",
                horizontal() ? (side() === "start" ? "origin-bottom" : "origin-top") : side() === "start" ? "origin-right" : "origin-left",
                props.previewClass,
              )}
            >
              <Show when={lastItem()} keyed>
                {(item) => (
                  <div class="animate-in fade-in-0 slide-in-from-bottom-1 duration-quick ease-ash motion-reduce:slide-in-from-bottom-0">
                    {props.renderPreview ? props.renderPreview(item) : <DefaultPreview item={item} />}
                  </div>
                )}
              </Show>
            </div>
          </div>
        </Show>
      </div>
      <Show when={props.children}>
        <div class="min-w-0 flex-1">{props.children}</div>
      </Show>
    </div>
  );
}
