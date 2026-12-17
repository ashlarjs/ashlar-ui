import { HoverCard as KHoverCard } from "@kobalte/core/hover-card";
import type { JSX } from "@solidjs/web";
import { createContext, createSignal, omit, useContext } from "solid-js";
import { cn, type KobalteAttrs } from "../lib/utils";

type Ctx = { setTrigger: (el: HTMLElement) => void; suppress: (on: boolean) => void; setOpen: (open: boolean) => void };
const OverflowHintContext = createContext<Ctx>();

function useOverflowHint() {
  const ctx = useContext(OverflowHintContext);
  if (!ctx) throw new Error("OverflowHint parts must be used inside <OverflowHint>");
  return ctx;
}

/** True when the element's text is cut off (single-line ellipsis or a line clamp). */
function isTruncated(el: HTMLElement | undefined) {
  if (!el) return false;
  return el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight;
}

type Side = "top" | "bottom" | "left" | "right";
type Align = "start" | "center" | "end";

export type OverflowHintProps = {
  children: JSX.Element;
  onOpenChange?: (open: boolean) => void;
  /** Wait before opening, in ms. Default 300. */
  delay?: number;
  /** Wait before closing, in ms. Default 150. */
  closeDelay?: number;
  /** Default "top". */
  side?: Side;
  align?: Align;
  /** Gap in px. Default 6. */
  sideOffset?: number;
};

/**
 * Shows the full text of a truncated label on hover. Opens only while the
 * trigger is actually cut off; the pointer can move into the popup to select
 * and copy the text.
 */
export function OverflowHint(props: OverflowHintProps) {
  const [open, setOpen] = createSignal(false);
  let trigger: HTMLElement | undefined;
  let suppressed = false;
  const placement = () => {
    const side = props.side ?? "top";
    const align = props.align ?? "center";
    return (align === "center" ? side : `${side}-${align}`) as "top";
  };
  return (
    <OverflowHintContext
      value={{
        setTrigger: (el) => (trigger = el),
        suppress: (on) => (suppressed = on),
        setOpen,
      }}
    >
      <KHoverCard
        open={open()}
        onOpenChange={(next) => {
          if (next && (suppressed || !isTruncated(trigger))) return;
          setOpen(next);
          props.onOpenChange?.(next);
        }}
        openDelay={props.delay ?? 300}
        closeDelay={props.closeDelay ?? 150}
        placement={placement()}
        gutter={props.sideOffset ?? 6}
        overflowPadding={8}
      >
        {props.children}
      </KHoverCard>
    </OverflowHintContext>
  );
}

export type OverflowHintTriggerProps = KobalteAttrs<JSX.HTMLAttributes<HTMLSpanElement>> & {
  /** Lines before the text is cut off. Default 1. */
  lines?: 1 | 2 | 3;
};

/** The text that truncates (ellipsis after `lines`); its own box is what gets measured. Renders a `span`. */
export function OverflowHintTrigger(props: OverflowHintTriggerProps) {
  const ctx = useOverflowHint();
  const rest = omit(props, "class", "lines");
  return (
    <KHoverCard.Trigger
      as="span"
      ref={ctx.setTrigger}
      data-slot="overflow-hint-trigger"
      data-lines={props.lines ?? 1}
      class={cn(
        "block min-w-0 truncate data-[lines=2]:line-clamp-2 data-[lines=2]:whitespace-normal data-[lines=3]:line-clamp-3 data-[lines=3]:whitespace-normal",
        props.class,
      )}
      // A press means select or drag: close and stay closed until the pointer leaves.
      onPointerDown={() => {
        ctx.suppress(true);
        ctx.setOpen(false);
      }}
      onPointerLeave={() => ctx.suppress(false)}
      {...(rest as any)}
    />
  );
}

/** Portal and popup in one. Wraps long text and scrolls past its max height. */
export function OverflowHintContent(props: KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>>) {
  const rest = omit(props, "class");
  return (
    <KHoverCard.Portal>
      <KHoverCard.Content
        data-slot="overflow-hint-content"
        class={cn(
          "z-50 max-h-48 w-max max-w-[min(20rem,calc(100vw-1rem))] origin-(--kb-hovercard-content-transform-origin) cursor-text overflow-y-auto overscroll-contain rounded-lg border border-border bg-popover text-popover-foreground shadow-surface px-2 py-1 text-ui-sm leading-snug wrap-break-word whitespace-pre-line text-popover-foreground outline-none select-text",
          "data-expanded:animate-in data-expanded:fade-in-0 data-expanded:zoom-in-98 data-expanded:duration-quick data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-98 data-closed:duration-instant data-closed:ease-exit motion-reduce:data-expanded:[--tw-enter-scale:1] motion-reduce:data-expanded:[--tw-enter-translate-y:0] motion-reduce:data-closed:[--tw-exit-scale:1] motion-reduce:data-closed:[--tw-exit-translate-y:0]",
          props.class,
        )}
        {...rest}
      />
    </KHoverCard.Portal>
  );
}

export type OverflowHintTextProps = Omit<OverflowHintTriggerProps, "children"> &
  Pick<OverflowHintProps, "side" | "align" | "sideOffset" | "delay" | "closeDelay"> & {
    children: JSX.Element;
    /** Popup content. Defaults to `children`. */
    hint?: JSX.Element;
  };

/** A truncating span with its hint. Use the parts to style the hint or show other content. */
export function OverflowHintText(props: OverflowHintTextProps) {
  const rest = omit(props, "children", "hint", "side", "align", "sideOffset", "delay", "closeDelay");
  return (
    <OverflowHint side={props.side} align={props.align} sideOffset={props.sideOffset} delay={props.delay} closeDelay={props.closeDelay}>
      <OverflowHintTrigger {...rest}>{props.children}</OverflowHintTrigger>
      <OverflowHintContent>{props.hint ?? props.children}</OverflowHintContent>
    </OverflowHint>
  );
}
