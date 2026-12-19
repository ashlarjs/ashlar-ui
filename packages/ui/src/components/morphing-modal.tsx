// Namespace import: `Dialog.Content` on the merged root is replaced by AlertDialogContent once
// @kobalte/core/alert-dialog loads (it Object.assigns onto the same function), the named exports are not.
import * as KDialog from "@kobalte/core/dialog";
import type { JSX } from "@solidjs/web";
import { Show, createContext, createSignal, omit, onSettled, useContext, type Accessor } from "solid-js";
import { animate } from "motion";
import { ChevronLeftIcon, XIcon } from "../icons";
import { reducedMotion } from "../lib/motion";
import { createOverlayState } from "../lib/presence";
import { cn, type KobalteAttrs } from "../lib/utils";
import { useLabels } from "./locale-provider";

/*
 * One modal surface with several inner views. Navigating pushes a view onto a
 * stack; the panel springs to the new view's height while the new view slides and
 * un-blurs in from the direction of travel. Back pops the stack. The dialog primitive
 * provides the focus trap, Escape, scroll lock and ARIA.
 *
 * shortcut: the outgoing view unmounts at once instead of sliding out alongside the incoming one;
 * add an exit pass if the cut reads as abrupt.
 */

const HEIGHT_SPRING = { type: "spring", stiffness: 420, damping: 38, mass: 0.6 } as const;
const VIEW_SPRING = { type: "spring", stiffness: 460, damping: 36, mass: 0.6 } as const;

type MorphingModalContextValue = {
  view: Accessor<string>;
  direction: Accessor<1 | -1>;
  canGoBack: Accessor<boolean>;
  /** Go to a view (pushes it onto the back stack). */
  push: (view: string) => void;
  /** Return to the previous view. */
  back: () => void;
  /** Jump back to the first view and clear the stack. */
  reset: () => void;
  navigated: () => boolean;
};

const MorphingModalContext = createContext<MorphingModalContextValue>();

export function useMorphingModal() {
  const ctx = useContext(MorphingModalContext);
  if (!ctx) throw new Error("useMorphingModal must be used within <MorphingModal>");
  return ctx;
}

export type MorphingModalProps = {
  children: JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The view shown when the modal opens. Default "main". */
  defaultView?: string;
  onViewChange?: (view: string) => void;
};

export function MorphingModal(props: MorphingModalProps) {
  const first = () => props.defaultView ?? "main";
  const [stack, setStack] = createSignal<string[]>([first()]);
  const [direction, setDirection] = createSignal<1 | -1>(1);
  let navigated = false;
  const view = () => stack()[stack().length - 1];

  const push = (next: string) => {
    const s = stack();
    if (s[s.length - 1] === next) return;
    navigated = true;
    setDirection(1);
    setStack([...s, next]);
    props.onViewChange?.(next);
  };
  const back = () => {
    const s = stack();
    if (s.length < 2) return;
    navigated = true;
    setDirection(-1);
    setStack(s.slice(0, -1));
    props.onViewChange?.(s[s.length - 2]);
  };
  const reset = () => {
    navigated = false;
    setDirection(-1);
    const s = stack();
    if (s.length === 1 && s[0] === first()) return;
    setStack([first()]);
    props.onViewChange?.(first());
  };

  const state = createOverlayState(props);
  return (
    <MorphingModalContext
      value={{ view, direction, canGoBack: () => stack().length > 1, push, back, reset, navigated: () => navigated }}
    >
      <KDialog.Root
        open={state.open()}
        forceMount={state.forceMount()}
        translations={{ dismiss: "" }}
        onOpenChange={(open) => {
          // Start from the first view next time.
          if (open) reset();
          state.setOpen(open);
        }}
      >
        {props.children}
      </KDialog.Root>
    </MorphingModalContext>
  );
}

export const MorphingModalTrigger = KDialog.Trigger;
export const MorphingModalClose = KDialog.CloseButton;

export type MorphingModalContentProps = KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>> & {
  /** Show the close button in the top corner. Default true. */
  showCloseButton?: boolean;
  /** Accessible name of the close button. Default "Close". */
  closeLabel?: string;
};

/** Put `MorphingModalView`s inside; only the active one renders. */
export function MorphingModalContent(props: MorphingModalContentProps) {
  const labels = useLabels("morphingModal");
  const rest = omit(props, "class", "children", "showCloseButton", "closeLabel");
  // Runs on every open, when the content is created. The observer goes with the element.
  const track = (outer: HTMLDivElement) => {
    const inner = outer.firstElementChild as HTMLElement;
    let last = 0;
    new ResizeObserver(() => {
      const h = inner.offsetHeight;
      if (h === last) return;
      if (last === 0) outer.style.height = `${h}px`;
      else animate(outer, { height: [`${last}px`, `${h}px`] }, reducedMotion() ? { duration: 0 } : HEIGHT_SPRING);
      last = h;
    }).observe(inner);
  };
  return (
    <KDialog.Portal>
      <KDialog.Overlay
        data-slot="morphing-modal-backdrop"
        class="fixed inset-0 z-50 bg-black/40 data-expanded:animate-in data-expanded:fade-in-0 data-expanded:duration-standard data-closed:animate-out data-closed:fade-out-0 data-closed:duration-quick data-closed:ease-exit"
      />
      <div class="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
        <KDialog.Content
          data-slot="morphing-modal-content"
          class={cn(
            "pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-3xl border border-border bg-popover text-popover-foreground shadow-xl outline-none",
            "data-expanded:animate-in data-expanded:fade-in-0 data-expanded:zoom-in-96 data-expanded:slide-in-from-bottom-3 data-expanded:duration-standard data-expanded:ease-ash",
            "data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-96 data-closed:duration-quick data-closed:ease-exit motion-reduce:data-expanded:[--tw-enter-scale:1] motion-reduce:data-expanded:[--tw-enter-translate-y:0] motion-reduce:data-closed:[--tw-exit-scale:1] motion-reduce:data-closed:[--tw-exit-translate-y:0]",
            props.class,
          )}
          {...rest}
        >
          <div ref={track} class="relative overflow-hidden">
            <div class="relative">
              {props.children}
            </div>
          </div>
          <Show when={props.showCloseButton !== false}>
            <KDialog.CloseButton
              data-slot="morphing-modal-close"
              aria-label={props.closeLabel ?? labels().close}
              class="absolute end-4 top-4 inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-instant outline-none hover:bg-muted hover:text-foreground focus-key:focus-border"
            >
              <XIcon size={16} />
            </KDialog.CloseButton>
          </Show>
        </KDialog.Content>
      </div>
    </KDialog.Portal>
  );
}

export type MorphingModalViewProps = JSX.HTMLAttributes<HTMLDivElement> & {
  /** Identifier other parts navigate to. */
  name: string;
};

/** One screen of the modal. Only the active view renders. */
export function MorphingModalView(props: MorphingModalViewProps) {
  const ctx = useMorphingModal();
  return (
    <Show when={ctx.view() === props.name}>
      <ViewPanel {...props} />
    </Show>
  );
}

function ViewPanel(props: MorphingModalViewProps) {
  const ctx = useMorphingModal();
  const rest = omit(props, "class", "name");
  let el!: HTMLDivElement;
  onSettled(() => {
    if (!ctx.navigated()) return;
    const reduce = reducedMotion();
    const d = ctx.direction();
    animate(
      el,
      reduce ? { opacity: [0, 1] } : { opacity: [0, 1], x: [d * 28, 0], filter: ["blur(4px)", "blur(0px)"] },
      reduce ? { duration: 0.15 } : VIEW_SPRING,
    );
    // The pressed control has unmounted: move focus into the new view.
    const focusable = el.querySelector<HTMLElement>(
      "[autofocus], input:not([disabled]), textarea:not([disabled]), button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])",
    );
    (focusable ?? el).focus({ preventScroll: true });
  });
  return <div ref={el} tabindex={-1} data-slot="morphing-modal-view" data-view={props.name} class={cn("flex w-full flex-col gap-4 p-6 outline-none", props.class)} {...rest} />;
}

export function MorphingModalHeader(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const ctx = useMorphingModal();
  const rest = omit(props, "class", "children");
  return (
    <div data-slot="morphing-modal-header" class={cn("flex items-start gap-2 pe-8", props.class)} {...rest}>
      <Show when={ctx.canGoBack()}>
        <MorphingModalBack class="-ms-1.5 shrink-0" />
      </Show>
      <div class="flex min-w-0 flex-1 flex-col gap-1.5">{props.children}</div>
    </div>
  );
}

export function MorphingModalTitle(props: KobalteAttrs<JSX.HTMLAttributes<HTMLHeadingElement>>) {
  const rest = omit(props, "class");
  return <KDialog.Title data-slot="morphing-modal-title" class={cn("font-heading text-lg leading-8 font-semibold icon-bold", props.class)} {...rest} />;
}

export function MorphingModalDescription(props: KobalteAttrs<JSX.HTMLAttributes<HTMLParagraphElement>>) {
  const rest = omit(props, "class");
  return <KDialog.Description data-slot="morphing-modal-description" class={cn("text-ui-lg leading-relaxed text-muted-foreground", props.class)} {...rest} />;
}

/** Round back chevron that pops to the previous view. Renders nothing on the first view. */
export function MorphingModalBack(props: JSX.ButtonHTMLAttributes<HTMLButtonElement>) {
  const labels = useLabels("morphingModal");
  const ctx = useMorphingModal();
  const rest = omit(props, "class", "onClick", "aria-label");
  return (
    <Show when={ctx.canGoBack()}>
      <button
        type="button"
        data-slot="morphing-modal-back"
        aria-label={(props["aria-label"] as string | undefined) ?? labels().back}
        onClick={(e) => {
          if (typeof props.onClick === "function") (props.onClick as (e: MouseEvent) => void)(e);
          if (!e.defaultPrevented) ctx.back();
        }}
        class={cn(
          "inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-instant outline-none hover:bg-muted hover:text-foreground focus-key:focus-border",
          props.class,
        )}
        {...rest}
      >
        <ChevronLeftIcon class="rtl:-scale-x-100" size={16} />
      </button>
    </Show>
  );
}

/** A row that navigates to another view. */
export function MorphingModalLink(props: JSX.ButtonHTMLAttributes<HTMLButtonElement> & { to: string }) {
  const ctx = useMorphingModal();
  const rest = omit(props, "class", "onClick", "to");
  return (
    <button
      type="button"
      data-slot="morphing-modal-link"
      onClick={(e) => {
        if (typeof props.onClick === "function") (props.onClick as (e: MouseEvent) => void)(e);
        if (!e.defaultPrevented) ctx.push(props.to);
      }}
      class={cn(
        "flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-start text-ui font-medium transition-[background-color,box-shadow] duration-instant outline-none hover:bg-secondary focus-key:focus-border [&_svg]:size-4 [&_svg]:shrink-0",
        props.class,
      )}
      {...rest}
    />
  );
}

export function MorphingModalFooter(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="morphing-modal-footer" class={cn("flex items-center justify-end gap-2 pt-1", props.class)} {...rest} />;
}
