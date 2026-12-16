import type { JSX } from "@solidjs/web";
import { Show, createContext, createEffect, createSignal, createUniqueId, omit, onSettled, useContext, type Accessor } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";

/**
 * A keyboard-navigable list that does not take focus: the highlight is driven by a
 * value and `aria-activedescendant`, so focus can stay in an editor or input while
 * arrow keys move the highlight (slash menus, mention pickers, autocomplete).
 * Forward key events through the handle (`handle.onKeyDown(event)` returns
 * true when it handled the key), or focus the list itself and it handles them.
 */
export type MenuListHandle = {
  /** Handles ArrowUp/ArrowDown/Home/End/Enter/Tab. Returns true when the key was used. */
  onKeyDown: (event: KeyboardEvent) => boolean;
  /** Moves the highlight by `delta` enabled items. */
  move: (delta: number) => void;
  /** Activates the highlighted item (same as clicking it). Returns false when nothing is highlighted. */
  select: () => boolean;
};

type MenuListContextValue = { id: string; active: Accessor<string | undefined>; setActive: (value: string) => void };

const MenuListContext = createContext<MenuListContextValue>();

function useMenuListContext() {
  const ctx = useContext(MenuListContext);
  if (!ctx) throw new Error("MenuList parts must be used inside <MenuList>");
  return ctx;
}

export const menuListVariants = cva("flex flex-col outline-none", {
  variants: {
    variant: {
      popup: "max-h-80 overflow-y-auto overscroll-contain frame-xl frame-p-1 border border-border bg-popover text-popover-foreground shadow-surface",
      plain: "",
    },
  },
  defaultVariants: { variant: "popup" },
});

function itemsOf(root: HTMLElement | undefined) {
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLElement>('[data-slot="menu-list-item"]:not([data-disabled])'));
}

export type MenuListProps = JSX.HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof menuListVariants> & {
    /** Receives the keyboard handle. */
    handle?: (handle: MenuListHandle) => void;
    /** Highlighted item value (controlled). */
    activeValue?: string;
    defaultActiveValue?: string;
    onActiveValueChange?: (value: string) => void;
    /** Wrap from the last item to the first. Default true. */
    loop?: boolean;
  };

export function MenuList(props: MenuListProps) {
  const rest = omit(props, "handle", "class", "variant", "activeValue", "defaultActiveValue", "onActiveValueChange", "loop", "children", "onKeyDown");
  const id = createUniqueId();
  let root!: HTMLDivElement;
  const [own, setOwn] = createSignal(props.defaultActiveValue);
  const active = () => props.activeValue ?? own();
  const setActive = (value: string) => {
    setOwn(value);
    props.onActiveValueChange?.(value);
  };

  // Keep a highlight on an item that exists (first one when the list changes under it).
  const sync = () => {
    const items = itemsOf(root);
    if (items.length && !items.some((el) => el.dataset.value === active())) setActive(items[0].dataset.value ?? "");
  };
  onSettled(() => {
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(root, { subtree: true, childList: true });
    return () => mo.disconnect();
  });

  createEffect(active, () => {
    root?.querySelector<HTMLElement>('[data-slot="menu-list-item"][data-highlighted]')?.scrollIntoView({ block: "nearest" });
  });

  const move = (delta: number) => {
    const items = itemsOf(root);
    if (!items.length) return;
    const i = items.findIndex((el) => el.dataset.value === active());
    let next = i + delta;
    if (i === -1) next = delta > 0 ? 0 : items.length - 1;
    else if (props.loop !== false) next = (next + items.length) % items.length;
    else next = Math.max(0, Math.min(items.length - 1, next));
    setActive(items[next].dataset.value ?? "");
  };

  const select = () => {
    const el = itemsOf(root).find((item) => item.dataset.value === active());
    if (!el) return false;
    el.click();
    return true;
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const items = itemsOf(root);
    switch (event.key) {
      case "ArrowDown":
        move(1);
        return true;
      case "ArrowUp":
        move(-1);
        return true;
      case "Home":
        if (items[0]) setActive(items[0].dataset.value ?? "");
        return items.length > 0;
      case "End":
        if (items.length) setActive(items[items.length - 1].dataset.value ?? "");
        return items.length > 0;
      case "Enter":
      case "Tab":
        return select();
      default:
        return false;
    }
  };

  props.handle?.({ onKeyDown, move, select });

  return (
    <MenuListContext value={{ id, active, setActive }}>
      <div
        ref={root}
        role="listbox"
        data-slot="menu-list"
        aria-activedescendant={active() ? `${id}-${active()}` : undefined}
        class={cn(menuListVariants({ variant: props.variant }), props.class)}
        onKeyDown={(event) => {
          if (typeof props.onKeyDown === "function") (props.onKeyDown as (e: KeyboardEvent) => void)(event);
          if (!event.defaultPrevented && onKeyDown(event)) event.preventDefault();
        }}
        {...rest}
      >
        {props.children}
      </div>
    </MenuListContext>
  );
}

export function MenuListGroup(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div role="group" data-slot="menu-list-group" class={cn("flex flex-col", props.class)} {...rest} />;
}

export function MenuListLabel(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="menu-list-label" class={cn("px-2 pt-1.5 pb-1 text-ui-xs font-medium text-muted-foreground", props.class)} {...rest} />;
}

export type MenuListItemProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "onSelect"> & {
  /** Unique value, used for the highlight. */
  value: string;
  onSelect?: () => void;
  disabled?: boolean;
};

export function MenuListItem(props: MenuListItemProps) {
  const ctx = useMenuListContext();
  const rest = omit(props, "class", "value", "onSelect", "disabled", "onClick");
  const highlighted = () => ctx.active() === props.value;
  return (
    <div
      id={`${ctx.id}-${props.value}`}
      role="option"
      aria-selected={highlighted() ? "true" : "false"}
      aria-disabled={props.disabled ? "true" : undefined}
      data-slot="menu-list-item"
      data-value={props.value}
      data-highlighted={highlighted() ? "" : undefined}
      data-disabled={props.disabled ? "" : undefined}
      // Keep focus where it is (the editor): a pointer press must not blur it.
      onMouseDown={(e) => e.preventDefault()}
      onMouseMove={() => {
        if (!highlighted() && !props.disabled) ctx.setActive(props.value);
      }}
      onClick={(e) => {
        if (typeof props.onClick === "function") (props.onClick as (e: MouseEvent) => void)(e);
        if (!props.disabled && !e.defaultPrevented) props.onSelect?.();
      }}
      class={cn(
        "relative flex min-h-6.5 cursor-default items-center gap-2 rounded-inner px-2 py-px text-ui outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-64 data-highlighted:bg-secondary [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground data-highlighted:[&_svg]:text-foreground",
        props.class,
      )}
      {...rest}
    />
  );
}

export function MenuListItemText(props: Omit<JSX.HTMLAttributes<HTMLSpanElement>, "title"> & { title: JSX.Element; description?: JSX.Element }) {
  const rest = omit(props, "class", "title", "description");
  return (
    <span data-slot="menu-list-item-text" class={cn("flex min-w-0 flex-1 flex-col py-1", props.class)} {...rest}>
      <span class="truncate">{props.title}</span>
      <Show when={props.description}>
        <span class="truncate text-ui-xs text-muted-foreground">{props.description}</span>
      </Show>
    </span>
  );
}

export function MenuListShortcut(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class");
  return <span data-slot="menu-list-shortcut" class={cn("ms-auto ps-4 font-sans text-ui-xs tracking-widest text-muted-foreground/72", props.class)} {...rest} />;
}

export function MenuListSeparator(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div role="separator" data-slot="menu-list-separator" class={cn("mx-2 my-1 h-px shrink-0 bg-border", props.class)} {...rest} />;
}

export function MenuListEmpty(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="menu-list-empty" class={cn("px-2 py-3 text-center text-ui text-muted-foreground", props.class)} {...rest} />;
}
