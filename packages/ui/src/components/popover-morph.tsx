import { Popover as KPopover } from "@kobalte/core/popover";
import type { JSX } from "@solidjs/web";
import { createContext, omit, useContext } from "solid-js";
import { animate } from "motion";
import { XIcon } from "../icons";
import { HoverOpenContext, createHoverOpen, useHoverPopup, withHoverTrigger, type HoverOpenProps } from "../lib/hover-open";
import { DURATION, EASE_OUT, reducedMotion } from "../lib/motion";
import { createOverlayState } from "../lib/presence";
import { cn, type KobalteAttrs } from "../lib/utils";
import { focusFirstIn } from "./popover";
import { useLabels } from "./locale-provider";

/*
 * A popover whose panel grows out of the trigger's own shape. It is anchored like
 * Popover (8px side offset, centred by default); while it opens, the panel's clip
 * starts as an exact copy of the trigger box and expands across the gap into the
 * popover surface. The Popover primitive handles focus, Escape, outside press and ARIA.
 * `openOnHover` opens it while the pointer rests on the trigger, like Popover.
 *
 * shortcut: closing fades and scales towards the trigger instead of folding back into it,
 * because the primitive unmounts on CSS animations only; upgrade when it exposes an exit hook.
 */

type MorphCtx = { trigger: () => HTMLElement | undefined; setTrigger: (el: HTMLElement) => void };
const MorphContext = createContext<MorphCtx>();

export type MorphPopoverProps = {
  children: JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Which side of the trigger the panel opens on (and grows towards). Default "bottom". */
  side?: "top" | "bottom";
  /** Which trigger edge the panel lines up with. Default "center". */
  align?: "start" | "center" | "end";
  /** Gap between trigger and panel in px. Default 8. */
  sideOffset?: number;
} & HoverOpenProps;

export function MorphPopover(props: MorphPopoverProps) {
  let trigger: HTMLElement | undefined;
  const state = createOverlayState(props);
  const hover = createHoverOpen(props, state.open, state.setOpen);
  const placement = () => {
    const side = props.side ?? "bottom";
    const align = props.align ?? "center";
    return (align === "center" ? side : `${side}-${align}`) as "bottom";
  };
  return (
    <MorphContext value={{ trigger: () => trigger, setTrigger: (el) => (trigger = el) }}>
      <HoverOpenContext value={hover}>
        <KPopover
          open={state.open()}
          onOpenChange={hover.setOpen}
          forceMount={state.forceMount()}
          placement={placement()}
          gutter={props.sideOffset ?? 8}
          overflowPadding={8}
          sameWidth={false}
          // Close parts take their name from their text, not a generic "Dismiss".
          translations={{ dismiss: "" }}
        >
          {props.children}
        </KPopover>
      </HoverOpenContext>
    </MorphContext>
  );
}

const Trigger = withHoverTrigger(KPopover.Trigger);

export function MorphPopoverTrigger(props: KobalteAttrs<JSX.ButtonHTMLAttributes<HTMLButtonElement>>) {
  const ctx = useContext(MorphContext);
  const rest = omit(props, "class");
  return (
    <Trigger
      ref={(el: HTMLElement) => ctx?.setTrigger(el)}
      data-slot="morph-popover-trigger"
      class={cn(
        "inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg bg-card px-3 text-ui font-medium text-secondary-foreground shadow-raised transition-[box-shadow,background-color] duration-instant ease-out outline-none select-none hover:bg-accent hover:shadow-raised-hover focus-key:focus-border data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
        props.class,
      )}
      {...rest}
    />
  );
}

export type MorphPopoverContentProps = KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>> & {
  /** Corner radius of the trigger shape the panel starts from, in px. Default 10. */
  triggerRadius?: number;
  /** Runs as focus returns on close; `preventDefault()` keeps focus where it is. */
  onCloseAutoFocus?: (event: Event) => void;
};

export function MorphPopoverContent(props: MorphPopoverContentProps) {
  const ctx = useContext(MorphContext);
  const rest = omit(props, "class", "children", "triggerRadius", "onPointerEnter", "onPointerLeave", "onCloseAutoFocus", "onFocusOut");
  const hover = useHoverPopup(props);
  let body!: HTMLDivElement;
  // Runs on every open, when the panel element is created. A hover-open panel leaves focus where it was.
  const onPanel = (panel: HTMLDivElement) => {
    if (!hover.byHover()) focusFirstIn(panel);
    const t = ctx?.trigger();
    if (!t || reducedMotion()) return;
    // Measure after the positioner has placed the panel.
    requestAnimationFrame(() => {
      const a = t.getBoundingClientRect();
      const b = panel.getBoundingClientRect();
      const r0 = props.triggerRadius ?? 10;
      const from = `inset(${a.top - b.top}px ${b.right - a.right}px ${b.bottom - a.bottom}px ${a.left - b.left}px round ${r0}px)`;
      const to = `inset(0px 0px 0px 0px round 16px)`;
      animate(panel, { clipPath: [from, to] }, { duration: 0.45, ease: EASE_OUT }).then(() => (panel.style.clipPath = ""));
      animate(Array.from(body.children), { opacity: [0, 1], y: [4, 0], filter: ["blur(3px)", "blur(0px)"] }, { duration: DURATION.calm, delay: 0.15, ease: EASE_OUT });
    });
  };
  return (
    <KPopover.Portal>
      <KPopover.Content
        ref={onPanel}
        tabindex={-1}
        data-slot="morph-popover-content"
        class={cn(
          "relative z-50 flex w-72 max-w-[calc(100vw-1rem)] origin-(--kb-popover-content-transform-origin) flex-col gap-3 rounded-2xl border border-border bg-popover text-popover-foreground shadow-surface p-4 text-ui text-popover-foreground outline-none",
          "data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-90 data-closed:duration-quick data-closed:ease-exit motion-reduce:data-expanded:animate-in motion-reduce:data-expanded:fade-in-0",
          props.class,
        )}
        onPointerEnter={hover.onPointerEnter}
        onPointerLeave={hover.onPointerLeave}
        onCloseAutoFocus={hover.onCloseAutoFocus}
        onFocusOut={hover.onFocusOut}
        {...rest}
      >
        <div ref={body} data-slot="morph-popover-body" class="contents">
          {props.children}
        </div>
      </KPopover.Content>
    </KPopover.Portal>
  );
}

export function MorphPopoverHeader(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="morph-popover-header" class={cn("flex flex-col gap-1 pe-8", props.class)} {...rest} />;
}

export function MorphPopoverTitle(props: KobalteAttrs<JSX.HTMLAttributes<HTMLHeadingElement>>) {
  const rest = omit(props, "class");
  return <KPopover.Title data-slot="morph-popover-title" class={cn("text-ui-lg leading-snug font-semibold icon-bold", props.class)} {...rest} />;
}

export function MorphPopoverDescription(props: KobalteAttrs<JSX.HTMLAttributes<HTMLParagraphElement>>) {
  const rest = omit(props, "class");
  return <KPopover.Description data-slot="morph-popover-description" class={cn("text-ui leading-relaxed text-muted-foreground", props.class)} {...rest} />;
}

export function MorphPopoverFooter(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="morph-popover-footer" class={cn("flex items-center justify-end gap-2", props.class)} {...rest} />;
}

/** Plain close part; pass `as={Button}` to turn a Button into a close control. */
export const MorphPopoverClose = KPopover.CloseButton;

/** Round × button pinned to the panel's top-right corner. */
export function MorphPopoverCloseButton(props: KobalteAttrs<JSX.ButtonHTMLAttributes<HTMLButtonElement>>) {
  const labels = useLabels("popoverMorph");
  const rest = omit(props, "class", "aria-label");
  return (
    <KPopover.CloseButton
      data-slot="morph-popover-close-button"
      aria-label={(props["aria-label"] as string | undefined) ?? labels().close}
      class={cn(
        "absolute end-3 top-3 inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-instant outline-none hover:bg-muted hover:text-foreground focus-key:focus-border",
        props.class,
      )}
      {...rest}
    >
      <XIcon size={14} />
    </KPopover.CloseButton>
  );
}
