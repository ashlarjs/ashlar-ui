// Namespace import: `Dialog.Content` on the merged root is replaced by AlertDialogContent once
// @kobalte/core/alert-dialog loads (it Object.assigns onto the same function), the named exports are not.
import * as KDialog from "@kobalte/core/dialog";
import type { JSX } from "@solidjs/web";
import { Show, omit } from "solid-js";
import { XIcon } from "../icons";
import { backdropMotion, dialogMotion } from "../lib/motion";
import { createOverlayState } from "../lib/presence";
import { cn, type KobalteAttrs } from "../lib/utils";
import { useLabels } from "./locale-provider";

function DialogRoot(props: { children: JSX.Element; open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; modal?: boolean; forceMount?: boolean }) {
  const state = createOverlayState(props);
  // Close parts take their names from their text, not a generic "Dismiss".
  return (
    <KDialog.Root translations={{ dismiss: "" }} open={state.open()} onOpenChange={state.setOpen} forceMount={state.forceMount()} modal={props.modal}>
      {props.children}
    </KDialog.Root>
  );
}
/** Root. Also carries the primitive parts (`Dialog.Portal`, `Dialog.Content`…) for custom layouts. */
export const Dialog = Object.assign(DialogRoot, {
  Root: KDialog.Root,
  Trigger: KDialog.Trigger,
  Portal: KDialog.Portal,
  Overlay: KDialog.Overlay,
  Content: KDialog.Content,
  CloseButton: KDialog.CloseButton,
  Title: KDialog.Title,
  Description: KDialog.Description,
});
export const DialogTrigger = KDialog.Trigger;
export const DialogClose = KDialog.CloseButton;

export type DialogContentProps = KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>> & {
  /** Show the close button in the top-right corner. Default true. */
  showClose?: boolean;
  /** Accessible name of the close button. Default "Close". */
  closeLabel?: string;
  /** Width: `sm` 24rem, `md` 28rem, `lg` 45rem, never wider than the window. Default "md". */
  size?: "sm" | "md" | "lg";
  /** A press on the backdrop closes it. Default true. */
  closeOnBackdrop?: boolean;
};

export function DialogContent(props: DialogContentProps) {
  const labels = useLabels("dialog");
  const rest = omit(props, "class", "children", "showClose", "closeLabel", "size", "closeOnBackdrop");
  return (
    <KDialog.Portal>
      <KDialog.Overlay
        data-slot="dialog-backdrop"
        class={cn("fixed inset-0 z-50 bg-black/40", backdropMotion)}
      />
      <div data-slot="dialog-viewport" class="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
        <KDialog.Content
          data-slot="dialog-content"
          data-size={props.size ?? "md"}
          onPointerDownOutside={(e: Event) => props.closeOnBackdrop === false && e.preventDefault()}
          class={cn(
            "pointer-events-auto relative flex max-h-full w-full max-w-md flex-col gap-3 overflow-y-auto overscroll-contain rounded-3xl border border-border bg-popover p-5 text-popover-foreground shadow-xl outline-none",
            dialogMotion,
            props.size === "sm" && "max-w-sm",
            props.size === "lg" && "max-w-[45rem]",
            props.class,
          )}
          {...rest}
        >
          {props.children}
          <Show when={props.showClose !== false}>
            {/* Last in the DOM (focus order unchanged) but shown first as a zero-height sticky row, so it stays
                pinned to the top-right corner while long content scrolls under it. */}
            <div data-slot="dialog-close-row" class="sticky top-0 z-10 order-first -mb-4 flex h-0 shrink-0 justify-end">
              <KDialog.CloseButton
                data-slot="dialog-close"
                aria-label={props.closeLabel ?? labels().close}
                class="-me-1.5 -mt-1.5 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-popover text-muted-foreground transition-colors outline-none hover:bg-secondary hover:text-foreground focus-key:focus-border"
              >
                <XIcon size={16} />
              </KDialog.CloseButton>
            </div>
          </Show>
        </KDialog.Content>
      </div>
    </KDialog.Portal>
  );
}

export function DialogHeader(props: KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>>) {
  const rest = omit(props, "class");
  return <div data-slot="dialog-header" class={cn("flex flex-col gap-1 pe-8", props.class)} {...rest} />;
}

export function DialogFooter(props: KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>>) {
  const rest = omit(props, "class");
  return <div data-slot="dialog-footer" class={cn("flex items-center justify-end gap-2 pt-2", props.class)} {...rest} />;
}

export function DialogTitle(props: KobalteAttrs<JSX.HTMLAttributes<HTMLHeadingElement>>) {
  const rest = omit(props, "class");
  return <KDialog.Title data-slot="dialog-title" class={cn("font-heading text-lg leading-tight font-semibold icon-bold", props.class)} {...rest} />;
}

export function DialogDescription(props: KobalteAttrs<JSX.HTMLAttributes<HTMLParagraphElement>>) {
  const rest = omit(props, "class");
  return (
    <KDialog.Description
      data-slot="dialog-description"
      class={cn("text-ui leading-snug text-pretty text-muted-foreground", props.class)}
      {...rest}
    />
  );
}
