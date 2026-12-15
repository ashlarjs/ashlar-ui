import { NavigationMenu as KNav, useNavigationMenuContext } from "@kobalte/core/navigation-menu";
import { useMenubarContext } from "@kobalte/core/menubar";
import type { JSX } from "@solidjs/web";
import { createEffect, createSignal, omit, untrack } from "solid-js";
import { ChevronDownIcon } from "../icons";
import { cn, type KobalteAttrs } from "../lib/utils";

/*
 * Site navigation with panels of links. One shared viewport resizes between panels as the pointer
 * moves across triggers.
 *
 *   <NavigationMenu>
 *     <NavigationMenuItem>
 *       <NavigationMenuTrigger>Product</NavigationMenuTrigger>
 *       <NavigationMenuContent>…<NavigationMenuLink href="…" /></NavigationMenuContent>
 *     </NavigationMenuItem>
 *     <NavigationMenuLink variant="trigger" href="/pricing">Pricing</NavigationMenuLink>
 *   </NavigationMenu>
 *
 * shortcut: top-level links (`variant="trigger"` / `"tab"`) are plain links in the tab order,
 * outside the triggers' arrow-key loop; move them into it if Kobalte adds top-level link items.
 */

/**
 * Kobalte 2.1's menus register/unregister and seed `lastValue` by writing signals synchronously
 * during render and cleanup, which triggers SERVER_WRITE on SSR and REACTIVE_WRITE_IN_OWNED_SCOPE
 * on client unmount in Solid 2. Render inside the root: no-op those writes on the server and defer
 * unregister to a microtask on the client.
 */
function DeferMenuUnregister() {
  const ctx = useMenubarContext();
  if (typeof window === "undefined") {
    ctx.registerMenu = () => {};
    ctx.unregisterMenu = () => {};
    ctx.setLastValue = () => {};
    return null;
  }
  const unregister = ctx.unregisterMenu;
  ctx.unregisterMenu = (value: string) => queueMicrotask(() => unregister(value));
  return null;
}

export function NavigationMenu(props: KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>> & { orientation?: "horizontal" | "vertical"; skipDelayDuration?: number }) {
  const rest = omit(props, "class", "children");
  const [present, setPresent] = createSignal(false);
  return (
    <KNav data-slot="navigation-menu" forceMount={present()} gutter={6} class={cn("relative flex min-w-max items-center gap-0.5", props.class)} {...rest}>
      <DeferMenuUnregister />
      {props.children}
      <MenuViewport setPresent={setPresent} />
    </KNav>
  );
}

// Kobalte releases the viewport immediately on close. Keep the real panel in place
// through its own exit, ignoring animations from the live demos inside it.
function MenuViewport(props: { setPresent: (value: boolean) => void }) {
  const menu = useNavigationMenuContext();
  const open = () => menu.dataset()["data-expanded"] !== undefined;
  createEffect(() => ({ expanded: open(), viewport: menu.viewportRef() }), ({ expanded, viewport }) => {
    if (expanded) {
      props.setPresent(true);
      return;
    }
    if (!viewport) return;
    let cancelled = false;
    const frame = requestAnimationFrame(async () => {
      const animations = viewport.getAnimations().filter((a) => "animationName" in a);
      await Promise.allSettled(animations.map((a) => a.finished));
      if (!cancelled && !untrack(open)) props.setPresent(false);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  });
  return (
    <KNav.Viewport
      data-slot="navigation-menu-viewport"
      inert={!open()}
      class="z-50 h-(--kb-navigation-menu-viewport-height) w-(--kb-navigation-menu-viewport-width) max-w-[calc(100vw-1rem)] origin-top overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-surface outline-none transition-[width,height] duration-calm ease-ash data-expanded:animate-in data-expanded:fade-in-0 data-expanded:slide-in-from-top-1 data-expanded:duration-standard data-closed:pointer-events-none data-closed:animate-out data-closed:fade-out-0 data-closed:slide-out-to-top-1 data-closed:duration-quick data-closed:ease-in-out data-closed:transition-none motion-reduce:transition-none motion-reduce:animate-none!"
    />
  );
}

/** Kept for parity with other layouts: the root is already the list, so this only groups its children. */
export function NavigationMenuList(props: { class?: string; children?: JSX.Element }) {
  return (
    <div data-slot="navigation-menu-list" role="none" class={cn("contents", props.class)}>
      {props.children}
    </div>
  );
}

/** One menu: a trigger and its panel. */
export const NavigationMenuItem = KNav.Menu;

const triggerClass =
  "inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-3 text-ui font-medium text-foreground no-underline outline-none select-none transition-colors duration-instant hover:bg-secondary focus-key:focus-border data-expanded:bg-secondary aria-[current=page]:bg-fill-active";

export function NavigationMenuTrigger(props: KobalteAttrs<JSX.ButtonHTMLAttributes<HTMLButtonElement>>) {
  const rest = omit(props, "class", "children");
  return (
    <KNav.Trigger data-slot="navigation-menu-trigger" class={cn("group/trigger", triggerClass, props.class)} {...(rest as object)}>
      {props.children}
      <ChevronDownIcon class="size-3.5 text-muted-foreground transition-transform duration-quick ease-ash group-data-expanded/trigger:rotate-180 motion-reduce:transition-none" />
    </KNav.Trigger>
  );
}

/** A panel of links. Size it with `class` (`w-96`, a grid). */
export function NavigationMenuContent(props: KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>>) {
  const rest = omit(props, "class");
  // Escape closes the panel; send focus back to its trigger rather than letting it fall to the page.
  function onKeyDown(e: KeyboardEvent) {
    if (e.key !== "Escape") return;
    const trigger = document.querySelector<HTMLElement>("[data-slot=navigation-menu-trigger][data-expanded]");
    if (trigger) requestAnimationFrame(() => trigger.focus());
  }
  return (
    <KNav.Portal>
      <KNav.Content
        data-slot="navigation-menu-content"
        onKeyDown={onKeyDown}
        class={cn("frame-xl frame-p-1.5 w-[calc(100vw-1rem)] outline-none sm:w-max", props.class)}
        {...rest}
      />
    </KNav.Portal>
  );
}

const linkVariants = {
  panel:
    "flex flex-col gap-0.5 rounded-inner px-2.5 py-2 text-ui no-underline outline-none transition-colors duration-instant data-highlighted:bg-secondary hover:bg-secondary focus-key:bg-focus-highlight aria-[current=page]:bg-fill-active [&>span+span]:text-ui-sm [&>span+span]:text-muted-foreground [&>span:first-child]:font-medium",
  trigger: triggerClass,
  // Section tabs in a header: full height, a 2px bar on the bottom edge under the current one.
  tab: "relative flex h-full items-center rounded-md px-2.5 text-ui font-medium text-muted-foreground no-underline outline-none transition-colors duration-instant after:absolute after:inset-x-2.5 after:-bottom-px after:h-0.5 after:rounded-full hover:text-foreground focus-key:focus-border aria-[current=page]:text-foreground aria-[current=page]:after:bg-foreground",
} as const;

export type NavigationMenuLinkProps = JSX.AnchorHTMLAttributes<HTMLAnchorElement> & {
  /** `panel`: a title and muted line inside a panel; `trigger`: a top-level link; `tab`: a header section tab. */
  variant?: keyof typeof linkVariants;
  /** The current page: `aria-current="page"`. */
  active?: boolean;
};

/** A link in a panel, a top-level link styled like a trigger, or a header section tab. */
export function NavigationMenuLink(props: NavigationMenuLinkProps) {
  const rest = omit(props, "class", "variant", "active");
  const variant = () => props.variant ?? "panel";
  const shared = () => ({
    "data-slot": "navigation-menu-link",
    "data-variant": variant(),
    "aria-current": props.active ? ("page" as const) : undefined,
    class: cn(linkVariants[variant()], props.class),
  });
  return variant() === "panel" ? <KNav.Item as="a" {...shared()} {...(rest as object)} /> : <a {...shared()} {...rest} />;
}
