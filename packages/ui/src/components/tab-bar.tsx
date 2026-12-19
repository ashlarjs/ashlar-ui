import type { JSX, ValidComponent } from "@solidjs/web";
import { dynamic } from "@solidjs/web";
import { createMemo, createSignal, onSettled, Show, omit } from "solid-js";
import { reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";
import { useLabels } from "./locale-provider";

/*
 * Bottom navigation for phones: evenly spaced items, each an icon above its label. The bar pads
 * itself by the bottom safe-area inset, so it can sit flush with the screen edge. The active
 * item swaps its outline glyph for the filled one (`activeIcon`) as well as turning foreground.
 *
 *   <TabBar class="fixed inset-x-0 bottom-0">
 *     <TabBarItem icon={<InboxIcon />} activeIcon={<InboxFilledIcon />} label="Inbox" active />
 *     <TabBarItem icon={<CalendarDaysIcon />} label="Calendar" as="a" href="/calendar" />
 *   </TabBar>
 *
 * With `indicator`, one pill sits behind the active icon and glides to the next active item, so the
 * eye follows the switch. It finds the active item by its `data-active`, so it works with links and
 * router state as well as `active`.
 */

export type TabBarProps = JSX.HTMLAttributes<HTMLElement> & {
  /** A pill behind the active icon that slides between items. Default false. */
  indicator?: boolean;
};

export function TabBar(props: TabBarProps) {
  const rest = omit(props, "class", "indicator", "children");
  const [pill, setPill] = createSignal<{ x: number; y: number } | null>(null, { ownedWrite: true });
  const [instant, setInstant] = createSignal(true, { ownedWrite: true });
  let nav!: HTMLElement;

  const place = () => {
    const icon = nav.querySelector<HTMLElement>('[data-slot="tab-bar-item"][data-active] [data-slot="tab-bar-icon"]');
    if (!icon) return setPill(null);
    const a = icon.getBoundingClientRect();
    const o = nav.getBoundingClientRect();
    // From nothing, appear in place; afterwards, slide.
    setInstant(!pill() || reducedMotion());
    setPill({ x: a.left - o.left - nav.clientLeft, y: a.top - o.top - nav.clientTop });
    if (instant()) requestAnimationFrame(() => setInstant(reducedMotion()));
  };

  onSettled(() => {
    if (!props.indicator) return;
    place();
    const mutations = new MutationObserver(place);
    mutations.observe(nav, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-active"] });
    const sizes = new ResizeObserver(() => {
      setInstant(true);
      place();
    });
    sizes.observe(nav);
    return () => {
      mutations.disconnect();
      sizes.disconnect();
    };
  });

  return (
    <nav
      ref={nav}
      data-slot="tab-bar"
      data-indicator={props.indicator ? "" : undefined}
      class={cn(
        "relative flex w-full min-w-0 items-stretch border-t border-border bg-background px-1 pb-[env(safe-area-inset-bottom)]",
        props.class,
      )}
      {...rest}
    >
      <Show when={props.indicator && pill()}>
        {(p) => (
          <span
            aria-hidden="true"
            data-slot="tab-bar-indicator"
            class={cn(
              "pointer-events-none absolute top-0 left-0 h-7 w-12 rounded-full bg-fill-active",
              !instant() && "transition-[translate] duration-standard ease-ash motion-reduce:transition-none",
            )}
            style={{ translate: `${p().x}px ${p().y}px` }}
          />
        )}
      </Show>
      {props.children}
    </nav>
  );
}

export type TabBarItemProps = Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  /** Element or component to render, e.g. `"a"` or a router Link. Default `button`. */
  as?: ValidComponent;
  href?: string;
  /** Outline glyph for the resting state. */
  icon: JSX.Element;
  /** Filled glyph shown while the item is active. */
  activeIcon?: JSX.Element;
  /** Visible label under the icon; also the accessible name. */
  label: JSX.Element;
  active?: boolean;
  /** A count badge (number) or an attention dot (`true`). */
  badge?: number | boolean;
};

/** One destination. The hover, press and focus ring sit on the round icon pill. */
export function TabBarItem(props: TabBarItemProps) {
  const labels = useLabels("tabBar");
  const rest = omit(props, "class", "as", "icon", "activeIcon", "label", "active", "badge");
  const Tag = dynamic(() => props.as ?? "button");
  const icon = createMemo(() => props.icon);
  const activeIcon = createMemo(() => props.activeIcon);
  const showBadge = () => props.badge !== undefined && props.badge !== false && props.badge !== 0;
  return (
    <Tag
      type={props.as ? undefined : "button"}
      data-slot="tab-bar-item"
      data-active={props.active ? "" : undefined}
      aria-current={props.active ? "page" : undefined}
      class={cn(
        "group/tab flex h-14 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 text-muted-foreground no-underline outline-none transition-colors duration-instant select-none data-active:text-foreground [-webkit-tap-highlight-color:transparent]",
        props.class,
      )}
      {...rest}
    >
      <span
        data-slot="tab-bar-icon"
        class="relative flex h-7 w-12 items-center justify-center rounded-full transition-[box-shadow,background-color] duration-instant group-hover/tab:bg-secondary group-[:focus-visible:not([data-pointer-focus])]/tab:focus-border group-active/tab:bg-fill-active [&_svg]:size-5 [&_svg]:shrink-0"
      >
        {props.active && activeIcon() ? activeIcon() : icon()}
        <Show when={showBadge()}>
          <span
            data-slot="tab-bar-badge"
            class={cn(
              "absolute top-0.5 left-[calc(50%+0.375rem)] flex items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-background",
              props.badge === true ? "size-2" : "h-3.5 min-w-3.5 px-1 text-ui-2xs font-semibold tabular-nums",
            )}
          >
            {props.badge === true ? <span class="sr-only">{labels().newActivity}</span> : (props.badge as number) > 99 ? "99+" : props.badge}
          </span>
        </Show>
      </span>
      <span data-slot="tab-bar-label" class="max-w-full truncate px-1 text-ui-2xs font-medium">
        {props.label}
      </span>
    </Tag>
  );
}
