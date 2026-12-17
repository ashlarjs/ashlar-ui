import { NavigationMenu as KNav, useNavigationMenuContext } from "@kobalte/core/navigation-menu";
import { useMenubarContext } from "@kobalte/core/menubar";
import type { JSX } from "@solidjs/web";
import { createEffect, createSignal, omit, onSettled, untrack } from "solid-js";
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

export function NavigationMenu(
  props: KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>> & {
    orientation?: "horizontal" | "vertical";
    skipDelayDuration?: number;
    /** Hover time before a panel opens, in ms. Default 80: a header menu should answer the pointer, not wait for it. */
    delayDuration?: number;
    /**
     * Mount the panels, hidden, once the page is idle, so the first open only flips classes. Use it
     * when a panel is heavy (live previews): mounting it on hover blocks the thread for the length of
     * the opening animation, and the panel pops in instead of easing in. Default false.
     */
    prewarm?: boolean;
    /** The gliding hover fill behind the triggers. Default true; turn it off when a surrounding row has its own `NavigationMenuHighlight`. */
    highlight?: boolean;
  },
) {
  const rest = omit(props, "class", "children", "highlight", "prewarm", "delayDuration");
  const [present, setPresent] = createSignal(false);
  onSettled(() => {
    if (!props.prewarm) return;
    const warm = () => setPresent(true);
    if (typeof requestIdleCallback === "undefined") {
      const timer = setTimeout(warm, 1500);
      return () => clearTimeout(timer);
    }
    const idle = requestIdleCallback(warm, { timeout: 2500 });
    return () => cancelIdleCallback(idle);
  });
  return (
    <KNav data-slot="navigation-menu" forceMount={present()} delayDuration={props.delayDuration ?? 80} gutter={6} class={cn(
        // A kept (prewarmed) viewport stays mounted while closed; its positioner must not catch clicks.
        "relative flex min-w-max items-center gap-0.5 [&_[data-popper-positioner]:not(:has(>[data-expanded]))]:pointer-events-none",
        props.class,
      )} {...rest}>
      <DeferMenuUnregister />
      {props.highlight !== false && <NavigationMenuHighlight />}
      {props.children}
      <MenuViewport setPresent={setPresent} keep={!!props.prewarm} />
    </KNav>
  );
}

// Kobalte releases the viewport immediately on close. Keep the real panel in place
// through its own exit, ignoring animations from the live demos inside it.
function MenuViewport(props: { setPresent: (value: boolean) => void; keep: boolean }) {
  // Prewarmed and never opened: mounted for speed, but it must not play its exit or show.
  const [opened, setOpened] = createSignal(false);
  const menu = useNavigationMenuContext();
  const open = () => menu.dataset()["data-expanded"] !== undefined;
  // Size the panel from its content's layout box. Kobalte measures with getBoundingClientRect, which
  // includes the opening scale, so it would lock the panel 3% too small and clip the last column.
  createEffect(() => menu.viewportRef(), (viewport) => {
    if (!viewport) return;
    const fit = () => {
      const contents = viewport.querySelectorAll<HTMLElement>("[data-slot=navigation-menu-content]");
      const live = [...contents].filter((c) => c.dataset.motion?.startsWith("to") !== true).at(-1);
      if (!live) return;
      viewport.style.setProperty("--nav-w", `${live.offsetWidth}px`);
      viewport.style.setProperty("--nav-h", `${live.offsetHeight}px`);
    };
    const resize = new ResizeObserver(fit);
    const watch = () => {
      resize.disconnect();
      viewport.querySelectorAll("[data-slot=navigation-menu-content]").forEach((c) => resize.observe(c));
      fit();
    };
    const mutate = new MutationObserver(watch);
    mutate.observe(viewport, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-motion"] });
    watch();
    return () => {
      mutate.disconnect();
      resize.disconnect();
    };
  });
  createEffect(() => ({ expanded: open(), viewport: menu.viewportRef() }), ({ expanded, viewport }) => {
    if (expanded) {
      setOpened(true);
      props.setPresent(true);
      return;
    }
    // Prewarmed panels stay mounted; the closed style hides them once the exit ends.
    if (props.keep) return;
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
      data-cold={opened() ? undefined : ""}
      class="data-cold:invisible data-cold:animate-none! data-closed:opacity-0 z-50 h-[var(--nav-h,var(--kb-navigation-menu-viewport-height))] w-[var(--nav-w,var(--kb-navigation-menu-viewport-width))] max-w-[calc(100vw-1rem)] origin-(--kb-menu-content-transform-origin) overflow-hidden rounded-3xl border-0 bg-popover/90 text-popover-foreground shadow-[0_12px_28px_-8px_rgb(0_0_0/0.14),0_30px_70px_-24px_rgb(0_0_0/0.22)] backdrop-blur-xl backdrop-saturate-150 outline-none transition-[width,height] duration-standard ease-ash dark:bg-popover/86 dark:shadow-[0_1px_0_rgb(255_255_255/0.06)_inset,0_12px_28px_-6px_rgb(0_0_0/0.55),0_30px_70px_-20px_rgb(0_0_0/0.7)] data-expanded:animate-in data-expanded:fade-in-0 data-expanded:zoom-in-[0.97] data-expanded:slide-in-from-top-1 data-expanded:duration-quick data-expanded:ease-ash data-closed:pointer-events-none data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-[0.97] data-closed:slide-out-to-top-1 data-closed:duration-instant data-closed:ease-exit data-closed:transition-none motion-reduce:transition-none motion-reduce:animate-none!"
    />
  );
}

const TOP = "[data-slot=navigation-menu-trigger],[data-slot=navigation-menu-link][data-variant=trigger]";

/**
 * One shared hover fill behind top-level links. It glides from link to link instead of each one
 * lighting up on its own, rests on an open menu's trigger, and fades when neither applies. Place it
 * first inside a positioned row; `NavigationMenu` adds one for its own triggers (`highlight={false}`
 * turns that off, for a header that places one over all its links).
 */
export function NavigationMenuHighlight(props: { selector?: string; class?: string }) {
  let pill!: HTMLSpanElement;
  let hovered: HTMLElement | undefined;
  const place = (target: HTMLElement | undefined) => {
    const box = pill.offsetParent?.getBoundingClientRect();
    if (!target || !box) {
      pill.style.opacity = "0";
      return;
    }
    const r = target.getBoundingClientRect();
    // Appearing from nothing, jump into place and fade; only glide between links.
    const fromHidden = pill.style.opacity !== "1";
    pill.style.transitionProperty = fromHidden ? "opacity" : "";
    pill.style.left = `${r.left - box.left}px`;
    pill.style.top = `${r.top - box.top}px`;
    pill.style.width = `${r.width}px`;
    pill.style.height = `${r.height}px`;
    pill.style.opacity = "1";
    if (fromHidden) requestAnimationFrame(() => (pill.style.transitionProperty = ""));
  };
  onSettled(() => {
    const root = pill.parentElement;
    if (!root) return;
    const selector = props.selector ?? TOP;
    const rest = () => root.querySelector<HTMLElement>("[data-slot=navigation-menu-trigger][data-expanded]") ?? undefined;
    const top = (node: EventTarget | null) => {
      const el = (node as Element | null)?.closest?.<HTMLElement>(selector);
      return el && root.contains(el) && !el.closest("[data-slot=navigation-menu-viewport]") ? el : undefined;
    };
    const over = (e: Event) => {
      const el = top(e.target);
      if (el) place((hovered = el));
    };
    const leave = (e: PointerEvent) => {
      if (!hovered || top(e.target) !== hovered || top(e.relatedTarget)) return;
      hovered = undefined;
      place(rest());
    };
    // A menu opening or closing moves the resting place.
    const watch = new MutationObserver(() => hovered || place(rest()));
    watch.observe(root, { subtree: true, attributes: true, attributeFilter: ["data-expanded"] });
    root.addEventListener("pointerover", over);
    root.addEventListener("focusin", over);
    root.addEventListener("pointerout", leave);
    return () => {
      watch.disconnect();
      root.removeEventListener("pointerover", over);
      root.removeEventListener("focusin", over);
      root.removeEventListener("pointerout", leave);
    };
  });
  return (
    <span
      ref={pill}
      aria-hidden="true"
      data-slot="navigation-menu-highlight"
      style={{ opacity: 0 }}
      class={cn("pointer-events-none absolute rounded-lg bg-secondary transition-[left,top,width,height,opacity] duration-standard ease-ash motion-reduce:transition-none", props.class)}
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
  "relative inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-3 text-ui font-medium text-foreground no-underline outline-none select-none transition-[color,scale] duration-instant active:scale-[0.97] focus-key:focus-border aria-[current=page]:bg-fill-active motion-reduce:active:scale-100";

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
        class={cn(
          "frame-3xl frame-p-3 w-[calc(100vw-1rem)] outline-none sm:w-max",
          // Moving between menus, the new panel drifts in from the side of the trigger it came from.
          "data-[motion=from-end]:animate-in data-[motion=from-end]:fade-in-0 data-[motion=from-end]:slide-in-from-right-3 data-[motion=from-start]:animate-in data-[motion=from-start]:fade-in-0 data-[motion=from-start]:slide-in-from-left-3 data-[motion^=from]:duration-standard data-[motion^=from]:ease-ash motion-reduce:animate-none!",
          props.class,
        )}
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
