import { Tabs as KTabs, useTabsContext } from "@kobalte/core/tabs";
import type { JSX } from "@solidjs/web";
import { createContext, createEffect, omit, onSettled, useContext } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { animate } from "motion";
import { cn, type KobalteAttrs } from "../lib/utils";
import { FADE_REDUCED, reducedMotion, SPRING_THUMB } from "../lib/motion";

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
        default: "gap-0.5 bg-muted",
        underline:
          "gap-1 shadow-[inset_0_-1px_0_var(--border)] data-[orientation=vertical]:gap-0.5 data-[orientation=vertical]:shadow-[inset_1px_0_0_var(--border)]",
        ghost: "gap-0.5",
      },
      size: { xs: "", sm: "", default: "", lg: "" },
    },
    compoundVariants: [
      { variant: "default", size: "xs", class: "frame-control-sm frame-p-0.5" },
      { variant: "default", size: "sm", class: "frame-control-md frame-p-1" },
      { variant: "default", size: ["default", "lg"], class: "frame-control frame-p-1" },
    ],
    defaultVariants: { variant: "default", size: "default" },
  },
);

export const tabsTabVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 font-medium whitespace-nowrap text-muted-foreground transition-colors duration-instant outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[orientation=vertical]:justify-start data-selected:text-foreground data-disabled:pointer-events-none data-disabled:opacity-64 data-icon-only:aspect-square data-icon-only:px-0 [&_svg]:size-3.5 [&_svg]:shrink-0",
  {
    variants: {
      variant: { default: "", underline: "rounded-md focus-visible:ring-inset", ghost: "rounded-inner focus-visible:ring-inset" },
      size: {
        xs: "px-2 text-ui-xs [&_svg]:size-3",
        sm: "px-2.5 text-ui-sm",
        default: "px-3 text-ui",
        lg: "px-3.5 text-ui-lg [&_svg]:size-4",
      },
    },
    compoundVariants: [
      { variant: "default", size: "xs", class: "h-5 rounded-inner" },
      { variant: "default", size: "sm", class: "h-5 rounded-inner" },
      { variant: "default", size: "default", class: "h-6 rounded-inner" },
      { variant: "default", size: "lg", class: "h-7 rounded-inner" },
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
  ghost: "bg-secondary",
  default: "bg-background shadow-raised dark:bg-fill-active",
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
        class={cn(tabsListVariants({ size: size(), variant: variant() }), props.class)}
        {...rest}
      >
        {props.children}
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
  let placed = false;

  /** The box under a tab: the full chip, or a 2px bar along its bottom (start edge when vertical). */
  function target(tab: HTMLElement) {
    const box = { x: tab.offsetLeft, y: tab.offsetTop, width: tab.offsetWidth, height: tab.offsetHeight };
    if (props.variant !== "underline") return box;
    return ctx.orientation() === "vertical"
      ? { x: 0, y: box.y, width: 2, height: box.height }
      : { x: box.x, y: box.y + box.height - 2, width: box.width, height: 2 };
  }

  function place(animated: boolean) {
    const tab = ctx.selectedTab();
    if (!el) return;
    if (!tab) {
      el.style.opacity = "0";
      return;
    }
    const to = target(tab);
    const snap = () => {
      el.style.transform = `translate(${to.x}px, ${to.y}px)`;
      el.style.width = `${to.width}px`;
      el.style.height = `${to.height}px`;
    };
    if (!animated || !placed) {
      snap();
      el.style.opacity = "1";
    } else if (reducedMotion()) {
      snap();
      void animate(el, { opacity: [0, 1] }, FADE_REDUCED);
    } else {
      el.style.opacity = "1";
      void animate(el, { x: to.x, y: to.y, width: `${to.width}px`, height: `${to.height}px` }, SPRING_THUMB);
    }
    placed = true;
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
    () => {
      place(true);
    },
  );

  return (
    <span
      ref={el}
      aria-hidden="true"
      data-slot="tabs-indicator"
      class={cn(
        "pointer-events-none absolute top-0 left-0 -z-10 opacity-0",
        props.variant !== "underline" && "rounded-inner",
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
      class={cn("outline-none focus-visible:ring-2 focus-visible:ring-ring", props.class)}
      {...rest}
    />
  );
}
