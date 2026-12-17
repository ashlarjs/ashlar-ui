import { animate } from "motion";
import type { JSX } from "@solidjs/web";
import { Show, createMemo, createSignal, createUniqueId, omit, onSettled, untrack } from "solid-js";
import { cn } from "../lib/utils";
import { DURATION, EASE_OUT, reducedMotion } from "../lib/motion";
import { WithTooltip } from "./tooltip";

/*
 * Controls that grow to reveal more: ExpandableButton (an icon button that shows its label) and
 * ExpandableChip (a chip that reveals a trailing action). The surface springs between its
 * content's widths instead of jumping.
 *
 * shortcut: the revealed part fades in but is removed without an exit fade, since Solid has no
 * presence helper here; add one if the collapse feels abrupt.
 */

type ExpandableState = {
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
};

function useExpanded(props: ExpandableState): [() => boolean, (v: boolean) => void] {
  const [inner, setInner] = createSignal(untrack(() => !!props.defaultExpanded));
  const open = () => props.expanded ?? inner();
  return [
    open,
    (v) => {
      setInner(v);
      props.onExpandedChange?.(v);
    },
  ];
}

/** Animates its own width to its content's natural width whenever that changes. */
function MorphWidth(props: { children: JSX.Element; class?: string }) {
  let outer!: HTMLSpanElement;
  let inner!: HTMLSpanElement;
  onSettled(() => {
    let last = inner.offsetWidth;
    outer.style.width = `${last}px`;
    const ro = new ResizeObserver(() => {
      const next = inner.offsetWidth;
      if (next === last) return;
      const from = last;
      last = next;
      if (reducedMotion()) {
        outer.style.width = `${next}px`;
        return;
      }
      animate(outer, { width: [`${from}px`, `${next}px`] }, { duration: DURATION.calm, ease: EASE_OUT as never });
    });
    ro.observe(inner);
    return () => ro.disconnect();
  });
  return (
    <span ref={outer} class="inline-flex h-full items-center overflow-hidden">
      <span ref={inner} class={cn("inline-flex w-max items-center", props.class)}>
        {props.children}
      </span>
    </span>
  );
}

const surface = "border border-border bg-card text-secondary-foreground shadow-raised hover:bg-accent hover:border-border-strong hover:shadow-raised-hover";
const reveal = "animate-in fade-in-0 zoom-in-95 duration-standard ease-ash motion-reduce:zoom-in-100";

export type ExpandableButtonProps = Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "children"> &
  ExpandableState & {
    /** Always visible. */
    icon: JSX.Element;
    /** Revealed beside the icon when expanded. Also the accessible name when it is text. */
    label: JSX.Element;
  };

/**
 * An icon button that grows to reveal its label on click; `aria-expanded` reflects it.
 * Call `event.preventDefault()` in onClick to keep it from toggling.
 */
export function ExpandableButton(props: ExpandableButtonProps) {
  const [open, setOpen] = useExpanded(props);
  const label = createMemo(() => props.label);
  const rest = omit(props, "icon", "label", "expanded", "defaultExpanded", "onExpandedChange", "onClick", "class", "aria-label");
  return (
    <WithTooltip
      type="button"
      tip={props["aria-label"] ?? (typeof label() === "string" ? (label() as string) : undefined)}
      tipDisabled={open()}
      data-slot="expandable-button"
      data-expanded={open() ? "" : undefined}
      aria-expanded={open() ? "true" : "false"}
      aria-label={props["aria-label"] ?? (typeof label() === "string" ? (label() as string) : undefined)}
      onClick={(e) => {
        if (typeof props.onClick === "function") props.onClick(e);
        if (!e.defaultPrevented) setOpen(!open());
      }}
      class={cn(
        "inline-flex h-10 shrink-0 cursor-pointer items-center rounded-control p-0.5 text-ui font-medium whitespace-nowrap outline-none select-none",
        "transition-[box-shadow,background-color,color] duration-instant focus-key:focus-border active:bg-muted disabled:pointer-events-none disabled:opacity-50",
        surface,
        "data-expanded:bg-primary data-expanded:text-primary-foreground data-expanded:shadow-primary data-expanded:hover:bg-primary-hover data-expanded:active:bg-primary-hover",
        props.class,
      )}
      {...rest}
    >
      <MorphWidth>
        <span aria-hidden="true" class="grid size-9 shrink-0 place-items-center [&_svg]:size-4.5">
          {props.icon}
        </span>
        <Show when={open()}>
          <span aria-hidden="true" class={cn("origin-left pe-3.5", reveal)}>
            {label()}
          </span>
        </Show>
      </MorphWidth>
    </WithTooltip>
  );
}

export type ExpandableChipProps = ExpandableState & {
  /** The chip's text; clicking it toggles the trailing action. */
  label: JSX.Element;
  actionIcon: JSX.Element;
  /** Accessible name of the action, e.g. "Remove Design". */
  actionLabel: string;
  onAction?: () => void;
  /** Collapse and return focus to the chip after the action runs. Default true. */
  collapseOnAction?: boolean;
  actionTone?: "default" | "destructive";
  disabled?: boolean;
  class?: string;
};

/** A chip that reveals a trailing action (remove, edit, copy) on click. Escape tucks it away. */
export function ExpandableChip(props: ExpandableChipProps) {
  const [open, setOpen] = useExpanded(props);
  const actionId = createUniqueId();
  let trigger!: HTMLButtonElement;
  return (
    <span
      role="group"
      data-slot="expandable-chip"
      data-expanded={open() ? "" : undefined}
      data-disabled={props.disabled ? "" : undefined}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open()) {
          e.stopPropagation();
          setOpen(false);
          trigger.focus();
        }
      }}
      class={cn(
        "inline-flex h-8 items-center frame-control frame-inset-1 text-ui-sm font-medium transition-[box-shadow,background-color] duration-instant data-disabled:pointer-events-none data-disabled:opacity-50",
        surface,
        props.class,
      )}
    >
      <MorphWidth>
        <button
          ref={trigger}
          type="button"
          disabled={props.disabled}
          aria-expanded={open() ? "true" : "false"}
          aria-controls={open() ? actionId : undefined}
          onClick={() => setOpen(!open())}
          class="h-8 cursor-pointer rounded-control px-3 whitespace-nowrap outline-none select-none focus-key:focus-border"
        >
          {props.label}
        </button>
        <Show when={open()}>
          <span class={cn("-ms-1.5 pe-1", reveal)}>
            <WithTooltip
              id={actionId}
              type="button"
              tip={props.actionLabel}
              aria-label={props.actionLabel}
              disabled={props.disabled}
              onClick={() => {
                props.onAction?.();
                if (props.collapseOnAction !== false) {
                  setOpen(false);
                  trigger.focus();
                }
              }}
              class={cn(
                "grid size-6 cursor-pointer place-items-center rounded-inner outline-none transition-colors duration-instant focus-key:focus-border [&_svg]:size-3.5",
                props.actionTone === "destructive" ? "text-destructive-text hover:bg-destructive/12" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {props.actionIcon}
            </WithTooltip>
          </span>
        </Show>
      </MorphWidth>
    </span>
  );
}
