import { ContextMenu as KContextMenu } from "@kobalte/core/context-menu";
import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { createOverlayState } from "../lib/presence";
import { cn, type KobalteAttrs } from "../lib/utils";
import { MenuGlide, menuPopupClass } from "./menu";

export {
  MenuCheckboxItem as ContextMenuCheckboxItem,
  MenuGroup as ContextMenuGroup,
  MenuItem as ContextMenuItem,
  MenuItems as ContextMenuItems,
  MenuLabel as ContextMenuLabel,
  MenuRadioGroup as ContextMenuRadioGroup,
  MenuRadioItem as ContextMenuRadioItem,
  MenuSeparator as ContextMenuSeparator,
  MenuShortcut as ContextMenuShortcut,
  MenuSub as ContextMenuSub,
  MenuSubContent as ContextMenuSubContent,
  MenuSubTrigger as ContextMenuSubTrigger,
} from "./menu";

/** A menu that opens at the pointer on right-click, on a long press, or with Shift+F10. */
export function ContextMenu(props: { children: JSX.Element; onOpenChange?: (open: boolean) => void; modal?: boolean }) {
  // A context menu opens itself from the pointer, so its state is only reported, never set.
  const state = createOverlayState({ onOpenChange: props.onOpenChange });
  return (
    <KContextMenu onOpenChange={state.setOpen} forceMount={state.forceMount()} modal={props.modal} overflowPadding={8}>
      {props.children}
    </KContextMenu>
  );
}

/** The area the menu opens on. */
export function ContextMenuTrigger(props: KobalteAttrs<Omit<JSX.HTMLAttributes<HTMLDivElement>, "onContextMenu">> & { disabled?: boolean }) {
  const rest = omit(props, "class");
  return <KContextMenu.Trigger data-slot="context-menu-trigger" class={cn("select-none", props.class)} {...rest} />;
}

export function ContextMenuContent(props: KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>>) {
  const rest = omit(props, "class", "children");
  return (
    <KContextMenu.Portal>
      <KContextMenu.Content data-slot="context-menu-content" class={cn(menuPopupClass, props.class)} {...rest}>
        <MenuGlide />
        {props.children}
      </KContextMenu.Content>
    </KContextMenu.Portal>
  );
}
