import { Tabs as KTabs, useTabsContext } from "@kobalte/core/tabs";
import type { JSX } from "@solidjs/web";
import { createContext, createEffect, omit, onSettled, untrack, useContext } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn, type KobalteAttrs } from "../lib/utils";
import { createIndicatorMotion } from "../lib/motion";

/*
 * Switch between panels of related content in one place.
 *
 *   <Tabs defaultValue="account">
 *     <TabsList>
 *       <TabsTab value="account">Account</TabsTab>
 *       <TabsTab value="billing">Billing</TabsTab>
 *     </TabsList>
 *     <TabsPanel value="account">…</TabsPanel>
 *   </Tabs>
 *
 * `default`: a flat grey track with one raised chip that slides to the active tab and resizes;
 * outer heights match Button (xs 24, sm 28, default 32, lg 36). The track is a frame on the control
 * radius, so the chip stays concentric with it at every radius preset.
 * `underline`: tabs on a hairline with a sliding 2px bar. `ghost`: no well and no line, the active
 * tab gets a soft fill, for tab rows inside another frame. A horizontal row that runs out of room
 * scrolls sideways with faded edges. Give icon-only tabs an `aria-label` and the `iconOnly` prop.
 */

export const tabsListVariants = cva(
  "relative z-0 inline-flex w-fit max-w-full shrink-0 items-center data-[orientation=horizontal]:overflow-x-auto data-[orientation=horizontal]:overscroll-x-contain data-[orientation=horizontal]:scrollbar-none data-[orientation=horizontal]:scroll-fade-x data-[orientation=vertical]:h-fit data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
  {
    variants: {
      variant: {
        default: "gap-0.5 bg-secondary/80",
        pill: "gap-0.5 rounded-full bg-secondary/80 p-1",
        underline:
          "gap-1 shadow-[inset_0_-1px_0_var(--border)] data-[orientation=vertical]:gap-0.5 data-[orientation=vertical]:shadow-[inset_1px_0_0_var(--border)]",
        ghost: "gap-0.5",
      },
      size: { xs: "", sm: "", default: "", lg: "" },
    },
    compoundVariants: [
      { variant: "default", size: "xs", class: "rounded-lg p-0.5" },
      { variant: "default", size: "sm", class: "rounded-xl p-1" },
      { variant: "default", size: ["default", "lg"], class: "rounded-xl p-1" },
      { variant: "pill", size: "xs", class: "p-0.5" },
    ],
    defaultVariants: { variant: "default", size: "default" },
  },
);

export const tabsTabVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 font-medium whitespace-nowrap text-muted-foreground transition-[color,transform] duration-instant outline-none hover:text-foreground focus-key:focus-border motion-safe:active:scale-[0.97] data-[orientation=vertical]:justify-start data-selected:text-foreground data-disabled:pointer-events-none data-disabled:opacity-64 data-icon-only:aspect-square data-icon-only:px-0 [&_svg]:size-3.5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "dark:data-selected:text-background",
        pill: "rounded-full dark:data-selected:text-background",
        underline: "rounded-md focus-key:focus-border",
        ghost: "rounded-inner focus-key:focus-border",
      },
      size: {
        xs: "px-2 text-ui-xs [&_svg]:size-3",
        sm: "px-2.5 text-ui-sm",
        default: "px-3 text-ui",
        lg: "px-3.5 text-ui-lg [&_svg]:size-4",
      },
    },
    compoundVariants: [
      { variant: ["default", "pill"], size: "xs", class: "h-5" },
      { variant: ["default", "pill"], size: "sm", class: "h-5" },
      { variant: ["default", "pill"], size: "default", class: "h-6" },
      { variant: ["default", "pill"], size: "lg", class: "h-7" },
      { variant: "default", size: "xs", class: "rounded-md" },
      { variant: "default", size: ["sm", "default", "lg"], class: "rounded-lg" },
      { variant: "underline", size: "xs", class: "h-6 px-1.5" },
      { variant: "underline", size: "sm", class: "h-7 px-2" },
      { variant: "underline", size: "default", class: "h-8 px-2.5" },
      { variant: "underline", size: "lg", class: "h-9 px-3" },
      { variant: "ghost", size: "xs", class: "h-6 px-2" },
      { variant: "ghost", size: "sm", class: "h-7 px-2.5" },
      { variant: "ghost", size: "default", class: "h-8 px-3" },
      { variant: "ghost", size: "lg", class: "h-9 px-3.5" },
    ],
    defaultVariants: { variant: "default", size: "default" },
  },
);

type TabsListVariantProps = VariantProps<typeof tabsListVariants>;
export type TabsSize = NonNullable<TabsListVariantProps["size"]>;
export type TabsVariant = NonNullable<TabsListVariantProps["variant"]>;

const TabsListContext = createContext<{ readonly size: TabsSize; readonly variant: TabsVariant }>({
  size: "default",
  variant: "default",
});

const INDICATOR: Record<TabsVariant, string> = {
  ghost: "rounded-lg bg-secondary",
  default:
    "rounded-lg bg-background shadow-[0_1px_3px_rgba(0,0,0,0.08),0_1px_1px_rgba(0,0,0,0.04)] dark:bg-foreground dark:shadow-[0_1px_4px_rgba(0,0,0,0.4)]",
  pill:
    "rounded-full bg-background shadow-[0_1px_3px_rgba(0,0,0,0.08),0_1px_1px_rgba(0,0,0,0.04)] dark:bg-foreground dark:shadow-[0_1px_4px_rgba(0,0,0,0.4)]",
  underline: "rounded-full bg-foreground",
};

export type TabsProps = KobalteAttrs<Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange">> & {
  value?: string;
  defaultValue?: string;
  /** Called with the newly selected tab's value. */
  onChange?: (value: string) => void;
  orientation?: "horizontal" | "vertical";
  /** `automatic` selects on arrow-key focus; `manual` waits for Enter or Space. Default automatic. */
  activationMode?: "automatic" | "manual";
  disabled?: boolean;
};

export function Tabs(props: TabsProps) {
  const rest = omit(props, "class");
  return <KTabs data-slot="tabs" class={cn("flex flex-col gap-3 data-[orientation=vertical]:flex-row", props.class)} {...rest} />;
}

export type TabsListProps = KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>> & {
  size?: TabsSize;
  variant?: TabsVariant;
};

/** Tab row. Follows the root orientation. `size` and `variant` apply to every tab inside. */
export function TabsList(props: TabsListProps) {
  const rest = omit(props, "class", "children", "size", "variant");
  const size = () => props.size ?? "default";
  const variant = () => props.variant ?? "default";
  let hoverEl!: HTMLSpanElement;
  const moveHover = createIndicatorMotion();

  function onPointerOver(e: PointerEvent) {
    if (e.pointerType !== "mouse" || !hoverEl) return;
    const tab = (e.target as HTMLElement).closest<HTMLElement>('[role="tab"]');
    if (!tab || tab.matches("[data-selected],[data-disabled]")) {
      hoverEl.style.opacity = "0";
      return;
    }
    moveHover(hoverEl, { x: tab.offsetLeft, y: tab.offsetTop, width: tab.offsetWidth, height: tab.offsetHeight }, true);
  }
  function onPointerLeave() {
    if (hoverEl) hoverEl.style.opacity = "0";
  }

  return (
    <TabsListContext
      value={{
        get size() {
          return size();
        },
        get variant() {
          return variant();
        },
      }}
    >
      <KTabs.List
        data-slot="tabs-list"
        data-size={size()}
        data-variant={variant()}
        onPointerOver={onPointerOver}
        onPointerLeave={onPointerLeave}
        class={cn(tabsListVariants({ size: size(), variant: variant() }), props.class)}
        {...rest}
      >
        {props.children}
        <span
          ref={hoverEl}
          aria-hidden="true"
          data-slot="tabs-hover"
          class={cn(
            "pointer-events-none absolute top-0 left-0 -z-20 bg-fill-hover/80 opacity-0 transition-opacity duration-instant",
            variant() === "pill" ? "rounded-full" : variant() === "underline" ? "rounded-lg" : "rounded-lg",
          )}
        />
        <TabsIndicator variant={variant()} />
      </KTabs.List>
    </TabsListContext>
  );
}

/**
 * Glides under the selected tab with a spring (a fade when motion is reduced). Written here rather
 * than with Kobalte's indicator, which only tracks one axis.
 */
function TabsIndicator(props: { variant: TabsVariant }) {
  const ctx = useTabsContext();
  let el!: HTMLSpanElement;
  const move = createIndicatorMotion();

  /** The box under a tab: the full chip, or a 2px bar along its bottom (start edge when vertical). */
  function target(tab: HTMLElement) {
    const box = { x: tab.offsetLeft, y: tab.offsetTop, width: tab.offsetWidth, height: tab.offsetHeight };
    if (props.variant !== "underline") return box;
    return untrack(ctx.orientation) === "vertical"
      ? { x: 0, y: box.y, width: 2, height: box.height }
      : { x: box.x, y: box.y + box.height - 2, width: box.width, height: 2 };
  }

  /** The effect passes the tab it tracked; layout callbacks read the current one untracked. */
  function place(animated: boolean, tab = untrack(ctx.selectedTab)) {
    if (el) move(el, tab ? target(tab) : null, animated);
  }

  onSettled(() => {
    place(false);
    // Layout shifts (fonts, container width) snap; only selection changes glide.
    const ro = new ResizeObserver(() => place(false));
    const list = el.parentElement;
    if (list) {
      ro.observe(list);
      for (const t of list.querySelectorAll('[role="tab"]')) ro.observe(t);
    }
    return () => ro.disconnect();
  });

  createEffect(
    () => ctx.selectedTab(),
    (tab) => {
      place(true, tab);
    },
  );

  return (
    <span
      ref={el}
      aria-hidden="true"
      data-slot="tabs-indicator"
      class={cn(
        "pointer-events-none absolute top-0 left-0 -z-10 opacity-0",
        INDICATOR[props.variant],
      )}
    />
  );
}

export type TabsTabProps = KobalteAttrs<Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "type">> & {
  value: string;
  disabled?: boolean;
  /** Square tab holding a single icon. Give it an `aria-label`. */
  iconOnly?: boolean;
};

export function TabsTab(props: TabsTabProps) {
  const list = useContext(TabsListContext);
  const rest = omit(props, "class", "iconOnly");
  return (
    <KTabs.Trigger
      data-slot="tabs-tab"
      data-size={list.size}
      data-icon-only={props.iconOnly ? "" : undefined}
      class={cn(tabsTabVariants({ size: list.size, variant: list.variant }), props.class)}
      {...rest}
    />
  );
}

export type TabsPanelProps = KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>> & {
  value: string;
  /** Keep the panel mounted while hidden. */
  forceMount?: boolean;
  /** Turns prose styles back on for this panel inside a `typeset` container (or names a preset). */
  typeset?: boolean | "docs" | "reading" | "chat";
};

export function TabsPanel(props: TabsPanelProps) {
  const rest = omit(props, "class", "typeset");
  return (
    <KTabs.Content
      data-slot="tabs-panel"
      data-typeset={props.typeset === true ? "" : props.typeset || undefined}
      class={cn(
        "outline-none focus-key:focus-border data-selected:animate-in data-selected:fade-in-0 data-selected:slide-in-from-bottom-1 data-selected:duration-quick data-selected:ease-ash motion-reduce:animate-none",
        props.class,
      )}
      {...rest}
    />
  );
}
