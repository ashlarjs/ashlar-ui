import { Menubar as KMenubar, useMenubarContext } from "@kobalte/core/menubar";
import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { CheckIcon, ChevronRightIcon } from "../icons";
import { MenuHighlight, navMenuContentClass, navMenuItemClass } from "../lib/nav-menu";
import { cn, type KobalteAttrs } from "../lib/utils";

/*
 * A row of menus, as in a desktop app's title bar. Arrow keys move between menus and, once one is
 * open, hovering another trigger switches to it.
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

export function Menubar(props: Div) {
  const rest = omit(props, "class", "children");
  return (
    <KMenubar data-slot="menubar" class={cn("frame-xl frame-p-1 flex h-9 w-fit items-center gap-0.5 border border-border bg-card shadow-raised", props.class)} {...rest}>
      <DeferMenuUnregister />
      {props.children}
    </KMenubar>
  );
}

export const MenubarMenu = KMenubar.Menu;
export const MenubarGroup = KMenubar.Group;
export const MenubarRadioGroup = KMenubar.RadioGroup;
export const MenubarSub = KMenubar.Sub;

export function MenubarTrigger(props: KobalteAttrs<JSX.ButtonHTMLAttributes<HTMLButtonElement>>) {
  const rest = omit(props, "class");
  return (
    <KMenubar.Trigger
      data-slot="menubar-trigger"
      class={cn(
        "inline-flex h-7 cursor-default items-center rounded-inner px-2.5 text-ui font-medium outline-none select-none transition-colors duration-instant hover:bg-secondary focus-key:focus-border data-expanded:bg-fill-active",
        props.class,
      )}
      {...(rest as object)}
    />
  );
}

export function MenubarContent(props: Div) {
  const rest = omit(props, "class", "children");
  return (
    <KMenubar.Portal>
      <KMenubar.Content data-slot="menubar-content" class={cn(navMenuContentClass, props.class)} {...rest}>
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
  const rest = omit(props, "class", "children");
  return (
    <KMenubar.Portal>
      <KMenubar.SubContent data-slot="menubar-sub-content" class={cn(navMenuContentClass, props.class)} {...rest}>
        <MenuHighlight />
        {props.children}
      </KMenubar.SubContent>
    </KMenubar.Portal>
  );
}
