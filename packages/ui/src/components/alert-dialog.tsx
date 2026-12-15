// Namespace import, like dialog.tsx: the merged Kobalte roots share one function object.
import * as KAlertDialog from "@kobalte/core/alert-dialog";
import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { Button, type ButtonProps } from "./button";
import { createOverlayState } from "../lib/presence";
import { backdropMotion, dialogMotion } from "../lib/motion";
import { cn, type KobalteAttrs } from "../lib/utils";

/*
 * A dialog that interrupts for a decision. Unlike Dialog it has no close button and a
 * backdrop click does not dismiss it: the user answers with Cancel or the action.
 */
function AlertDialogRoot(props: { children: JSX.Element; open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; forceMount?: boolean }) {
  const state = createOverlayState(props);
  // Cancel and the action take their names from their text, not a generic "Dismiss".
  return <KAlertDialog.Root translations={{ dismiss: "" }} open={state.open()} onOpenChange={state.setOpen} forceMount={state.forceMount()}>{props.children}</KAlertDialog.Root>;
}
export const AlertDialog = Object.assign(AlertDialogRoot, {
  Root: KAlertDialog.Root,
  Trigger: KAlertDialog.Trigger,
  Portal: KAlertDialog.Portal,
  Overlay: KAlertDialog.Overlay,
  Content: KAlertDialog.Content,
  CloseButton: KAlertDialog.CloseButton,
  Title: KAlertDialog.Title,
  Description: KAlertDialog.Description,
});
export const AlertDialogTrigger = KAlertDialog.Trigger;

export type AlertDialogContentProps = KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>> & {
  /** `sm` centres the text and puts the two buttons side by side. Default "default". */
  size?: "sm" | "default";
};

export function AlertDialogContent(props: AlertDialogContentProps) {
  const rest = omit(props, "class", "size", "children");
  const size = () => props.size ?? "default";
  let popup: HTMLDivElement | undefined;
  return (
    <KAlertDialog.Portal>
      <KAlertDialog.Overlay
        data-slot="alert-dialog-backdrop"
        class={cn("fixed inset-0 z-50 bg-black/40", backdropMotion)}
      />
      <div data-slot="alert-dialog-viewport" class="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
        <KAlertDialog.Content
          ref={popup}
          data-slot="alert-dialog-content"
          data-size={size()}
          // Cancel takes initial focus, so Enter never confirms by accident.
          onOpenAutoFocus={(e: Event) => {
            const cancel = popup?.querySelector<HTMLElement>("[data-alert-dialog-cancel]");
            if (cancel) {
              e.preventDefault();
              cancel.focus();
            }
          }}
          // A press outside does not dismiss it.
          onPointerDownOutside={(e: Event) => e.preventDefault()}
          class={cn(
            "group/alert-dialog pointer-events-auto relative flex max-h-full w-full flex-col gap-3 overflow-y-auto overscroll-contain rounded-3xl border border-border bg-popover p-5 text-popover-foreground shadow-xl outline-none",
            dialogMotion,
            size() === "sm" ? "max-w-xs" : "max-w-md",
            props.class,
          )}
          {...rest}
        >
          {props.children}
        </KAlertDialog.Content>
      </div>
    </KAlertDialog.Portal>
  );
}

export function AlertDialogHeader(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="alert-dialog-header"
      class={cn("flex flex-col gap-1 group-data-[size=sm]/alert-dialog:items-center group-data-[size=sm]/alert-dialog:text-center", props.class)}
      {...rest}
    />
  );
}

/** An icon or media above the title. */
export function AlertDialogMedia(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="alert-dialog-media" class={cn("mb-2 flex", props.class)} {...rest} />;
}

export function AlertDialogFooter(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="alert-dialog-footer"
      class={cn(
        "flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:items-center sm:justify-end group-data-[size=sm]/alert-dialog:grid group-data-[size=sm]/alert-dialog:grid-cols-2",
        props.class,
      )}
      {...rest}
    />
  );
}

export function AlertDialogTitle(props: KobalteAttrs<JSX.HTMLAttributes<HTMLHeadingElement>>) {
  const rest = omit(props, "class");
  return <KAlertDialog.Title data-slot="alert-dialog-title" class={cn("font-heading text-lg leading-tight font-semibold text-balance icon-bold", props.class)} {...rest} />;
}

export function AlertDialogDescription(props: KobalteAttrs<JSX.HTMLAttributes<HTMLParagraphElement>>) {
  const rest = omit(props, "class");
  return (
    <KAlertDialog.Description data-slot="alert-dialog-description" class={cn("text-ui leading-snug text-pretty text-muted-foreground", props.class)} {...rest} />
  );
}

/** Confirms and closes. Pass `variant="destructive"` for a delete. */
export function AlertDialogAction(props: ButtonProps) {
  return <KAlertDialog.CloseButton as={Button} data-slot="alert-dialog-action" {...(props as any)} />;
}

/** Dismisses without acting. Receives initial focus. */
export function AlertDialogCancel(props: ButtonProps) {
  return <KAlertDialog.CloseButton as={Button} variant="secondary" data-slot="alert-dialog-cancel" data-alert-dialog-cancel="" {...(props as any)} />;
}
