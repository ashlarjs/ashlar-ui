import { Menubar as KMenubar, useMenubarContext } from "@kobalte/core/menubar";
import type { JSX } from "@solidjs/web";
import { createContext, createSignal, createUniqueId, flush, omit, onCleanup, untrack, useContext } from "solid-js";
import { CheckIcon, ChevronRightIcon } from "../icons";
import { MenuHighlight, navMenuContentClass, navMenuItemClass } from "../lib/nav-menu";
import { HoverOpenContext, chain, createHoverOpen, useHoverPopup, withHoverTrigger, type HoverOpen, type HoverOpenProps } from "../lib/hover-open";
import { cn, type KobalteAttrs } from "../lib/utils";

/*
 * A row of menus, as in a desktop app's title bar. Arrow keys move between menus and, once one is
 * open, hovering another trigger switches to it. With `openOnHover`, resting on a trigger opens its
 * menu too, and the bar closes a moment after the pointer leaves it; a press pins the menu open.
 * shortcut: menu parts are styled here with the shared navigation menu classes; switch them to the
 * shared Menu parts once that component lands.
 */

type Div = KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>>;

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

export type MenubarProps = Div &
  HoverOpenProps & {
    /** The open menu's `value` (controlled; `undefined` when none is open). */
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string | undefined | null) => void;
  };

type MenubarContext = ReturnType<typeof useMenubarContext>;

type MenubarHover = {
  props: HoverOpenProps;
  /** Kobalte's menubar state, once the root has rendered. */
  kb: () => MenubarContext | undefined;
  menus: Map<string, HoverOpen>;
  /** Runs `open` with Kobalte's menu autofocus held off, so the menu opens without taking focus. */
  quietly: (open: () => void) => void;
};

const MenubarHoverContext = createContext<MenubarHover | undefined>(undefined);

/** Hands Kobalte's menubar context to the hover logic, which opens and closes menus through it. */
function BridgeMenubar(props: { set: (ctx: MenubarContext) => void }) {
  props.set(useMenubarContext());
  return null;
}

export function Menubar(props: MenubarProps) {
  const rest = omit(props, "class", "children", "openOnHover", "openDelay", "closeDelay", "onValueChange", "onPointerOver", "onPointerDown", "onKeyDown");
  let kb: MenubarContext | undefined;
  // Kobalte's "autofocus the open menu" flag, held here so a hover-open can keep it off: with it on,
  // opening a menu (or switching to the next) puts focus on its first item.
  const [autoFocus, setAutoFocus] = createSignal(false, { ownedWrite: true });
  let quiet = false;
  const quietly = (open: () => void) => {
    quiet = true;
    try {
      setAutoFocus(false);
      open();
    } finally {
      quiet = false;
    }
  };
  // One hover-open per menu, keyed by its value. Kobalte stays in charge of the open menu (an
  // `undefined` value is how it knows none is open); its changes pass through these so a press
  // on a hover-open menu pins it rather than closing it.
  const menus = new Map<string, HoverOpen>();
  let shown: string | undefined;
  // What the user last did on the bar. Kobalte opens a menu on its own when the pointer passes over
  // a trigger while the bar is active (after Escape, say): that open came from hover, not a press.
  let input: "hover" | "press" | "key" | undefined;
  const track = (kind: typeof input) => (e: Event) => {
    if (!e.isTrusted) return;
    if (kind === "hover" && (e as PointerEvent).pointerType === "touch") return;
    input = kind;
  };
  const onValueChange = (next: string | undefined | null) => {
    const prev = shown;
    shown = next ?? undefined;
    props.onValueChange?.(next);
    // Our own setValue echoes back here before Solid commits it; nothing changed.
    if (shown === prev) return;
    if (next) {
      const menu = menus.get(next);
      if (!menu || menu.byHover()) return;
      // Hovering across a hover-open bar hands over to the next menu, opened on hover too.
      const from = prev ? menus.get(prev) : undefined;
      // Focus goes back where it was before the first menu opened, not to an item of the last one.
      if (from?.byHover()) return menu.open(false, from.returnTo());
      if (props.openOnHover && input === "hover") return menu.open(false);
      // Otherwise Kobalte moved it (a click, the arrow keys, or hovering across a clicked-open bar):
      // whatever opens now was asked for, and hover does not close it.
      menu.pin();
    } else if (prev) {
      // The press that pins a hover-open menu closed it; open it again, now pinned, once
      // Kobalte's close has gone through.
      const menu = menus.get(prev);
      if (menu?.setOpen(false) === false)
        queueMicrotask(() => {
          flush();
          menu.setOpen(true);
        });
    }
  };
  const hover: MenubarHover = { props, kb: () => kb, menus, quietly };
  return (
    <MenubarHoverContext value={hover}>
      <KMenubar
        data-slot="menubar"
        class={cn("frame-xl frame-p-1 flex h-9 w-fit items-center gap-0.5 border border-border bg-card shadow-raised", props.class)}
        {...rest}
        onPointerOver={chain<PointerEvent>(() => props.onPointerOver, track("hover"))}
        onPointerDown={chain<PointerEvent>(() => props.onPointerDown, track("press"))}
        onKeyDown={chain<KeyboardEvent>(() => props.onKeyDown, track("key"))}
        onValueChange={onValueChange}
        autoFocusMenu={autoFocus()}
        onAutoFocusMenuChange={(v: boolean | ((prev: boolean) => boolean)) => {
          if (!quiet) setAutoFocus(v);
        }}
      >
        <DeferMenuUnregister />
        <BridgeMenubar set={(ctx) => (kb = ctx)} />
        {props.children}
      </KMenubar>
    </MenubarHoverContext>
  );
}

export type MenubarMenuProps = Parameters<typeof KMenubar.Menu>[0];

const MenubarMenuTriggerContext = createContext<(el: HTMLElement) => void>();

export function MenubarMenu(props: MenubarMenuProps) {
  const bar = useContext(MenubarHoverContext);
  const id = untrack(() => (props as { value?: string }).value) ?? createUniqueId();
  if (!bar) return <KMenubar.Menu {...props} value={id} />;
  let trigger: HTMLElement | undefined;
  // The menu's own open state; the bar's value can name a menu Kobalte has not opened.
  const isOpen = () => trigger?.getAttribute("aria-expanded") === "true";
  const hover: HoverOpen = createHoverOpen(bar.props, isOpen, (open) => {
    const kb = bar.kb();
    if (!kb || !trigger) return;
    if (!open) {
      if (isOpen()) kb.closeMenu();
      return;
    }
    if (isOpen()) return;
    // Kobalte opens a menubar menu only from its trigger: press it the way a click does, which
    // opens without moving focus to an item. (Untrusted, so it does not pin.)
    const press = () => trigger!.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, button: 0, pointerType: "mouse" }));
    if (!hover.byHover()) return press();
    // Opened by hover, the pointer is only passing over and the user may be typing elsewhere; and
    // focus leaving the bar would close it. So nothing takes focus: Kobalte's menu autofocus is
    // held off, and the trigger, which Kobalte focuses when its menu opens, declines while it settles.
    const el = trigger;
    el.focus = () => {};
    bar.quietly(press);
    flush();
    setTimeout(() => delete (el as { focus?: unknown }).focus);
  });
  bar.menus.set(id, hover);
  onCleanup(() => bar.menus.delete(id));
  return (
    <HoverOpenContext value={hover}>
      <MenubarMenuTriggerContext value={(el) => (trigger = el)}>
        <KMenubar.Menu {...props} value={id} />
      </MenubarMenuTriggerContext>
    </HoverOpenContext>
  );
}

const Trigger = withHoverTrigger(KMenubar.Trigger);
export const MenubarGroup = KMenubar.Group;
export const MenubarRadioGroup = KMenubar.RadioGroup;
export const MenubarSub = KMenubar.Sub;

export function MenubarTrigger(props: KobalteAttrs<JSX.ButtonHTMLAttributes<HTMLButtonElement>>) {
  const rest = omit(props, "class", "ref");
  const register = useContext(MenubarMenuTriggerContext);
  return (
    <Trigger
      ref={(el: HTMLElement) => {
        register?.(el);
        const user = props.ref as unknown;
        if (typeof user === "function") (user as (el: HTMLElement) => void)(el);
      }}
      data-slot="menubar-trigger"
      class={cn(
        "inline-flex h-7 cursor-default items-center rounded-inner px-2.5 text-ui font-medium outline-none select-none transition-colors duration-instant hover:bg-secondary focus-key:focus-border data-expanded:bg-fill-active",
        props.class,
      )}
      {...(rest as object)}
    />
  );
}

export function MenubarContent(props: Div & { onFocusOutside?: (e: Event) => void; onCloseAutoFocus?: (e: Event) => void }) {
  const rest = omit(props, "class", "children", "onPointerEnter", "onPointerLeave", "onFocusOutside", "onCloseAutoFocus", "onFocusOut");
  const hover = useHoverPopup(props);
  // A hover-open menu gave focus back to where it was; that is not a reason to close it.
  const onFocusOutside = chain<Event>(
    () => props.onFocusOutside,
    (e) => hover.byHover() && e.preventDefault(),
  );
  return (
    <KMenubar.Portal>
      <KMenubar.Content
        data-slot="menubar-content"
        class={cn(navMenuContentClass, props.class)}
        onPointerEnter={hover.onPointerEnter}
        onPointerLeave={hover.onPointerLeave}
        onFocusOutside={onFocusOutside}
        onCloseAutoFocus={hover.onCloseAutoFocus}
        onFocusOut={hover.onFocusOut}
        {...rest}
      >
        <MenuHighlight />
        {props.children}
      </KMenubar.Content>
    </KMenubar.Portal>
  );
}

const itemHighlight = "";

export type MenubarItemProps = KobalteAttrs<Omit<JSX.HTMLAttributes<HTMLDivElement>, "onSelect">> & {
  onSelect?: () => void;
  disabled?: boolean;
  closeOnSelect?: boolean;
  variant?: "default" | "destructive";
};

export function MenubarItem(props: MenubarItemProps) {
  const rest = omit(props, "class", "variant");
  return (
    <KMenubar.Item
      data-slot="menubar-item"
      data-variant={props.variant ?? "default"}
      class={cn(navMenuItemClass, itemHighlight, "data-[variant=destructive]:text-destructive-text", props.class)}
      {...rest}
    />
  );
}

export type MenubarCheckboxItemProps = KobalteAttrs<Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange" | "onSelect">> & {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  closeOnSelect?: boolean;
};

export function MenubarCheckboxItem(props: MenubarCheckboxItemProps) {
  const rest = omit(props, "class", "children");
  return (
    <KMenubar.CheckboxItem data-slot="menubar-checkbox-item" class={cn(navMenuItemClass, itemHighlight, "ps-7.5", props.class)} {...rest}>
      <KMenubar.ItemIndicator class="absolute start-2 flex size-4 items-center justify-center">
        <CheckIcon class="text-foreground!" />
      </KMenubar.ItemIndicator>
      {props.children}
    </KMenubar.CheckboxItem>
  );
}

export type MenubarRadioItemProps = KobalteAttrs<Omit<JSX.HTMLAttributes<HTMLDivElement>, "onSelect">> & { value: string; disabled?: boolean; closeOnSelect?: boolean };

/** A choice in a `MenubarRadioGroup`; the chosen one shows a neutral dot. */
export function MenubarRadioItem(props: MenubarRadioItemProps) {
  const rest = omit(props, "class", "children");
  return (
    <KMenubar.RadioItem data-slot="menubar-radio-item" class={cn(navMenuItemClass, itemHighlight, "ps-7.5", props.class)} {...rest}>
      <KMenubar.ItemIndicator class="absolute start-2 flex size-4 items-center justify-center">
        <span class="size-1.5 rounded-full bg-foreground" />
      </KMenubar.ItemIndicator>
      {props.children}
    </KMenubar.RadioItem>
  );
}

export function MenubarLabel(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="menubar-label" role="presentation" class={cn("px-2 pt-1.5 pb-1 text-ui-sm text-muted-foreground", props.class)} {...rest} />;
}

export function MenubarSeparator(props: { class?: string }) {
  return <KMenubar.Separator data-slot="menubar-separator" class={cn("mx-2 my-1 h-px border-0 bg-border", props.class)} />;
}

export function MenubarShortcut(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class");
  return <span data-slot="menubar-shortcut" dir="ltr" class={cn("ms-auto ps-4 font-sans text-ui-xs tracking-widest text-muted-foreground/72", props.class)} {...rest} />;
}

export function MenubarSubTrigger(props: Div) {
  const rest = omit(props, "class", "children");
  return (
    <KMenubar.SubTrigger data-slot="menubar-sub-trigger" class={cn(navMenuItemClass, itemHighlight, "data-expanded:bg-secondary", props.class)} {...rest}>
      {props.children}
      <ChevronRightIcon class="ms-auto rtl:rotate-180" />
    </KMenubar.SubTrigger>
  );
}

export function MenubarSubContent(props: Div) {
  const rest = omit(props, "class", "children", "onPointerEnter", "onPointerLeave");
  const hover = useHoverPopup(props);
  return (
    <KMenubar.Portal>
      <KMenubar.SubContent
        data-slot="menubar-sub-content"
        class={cn(navMenuContentClass, props.class)}
        onPointerEnter={hover.onPointerEnter}
        onPointerLeave={hover.onPointerLeave}
        {...rest}
      >
        <MenuHighlight />
        {props.children}
      </KMenubar.SubContent>
    </KMenubar.Portal>
  );
}
