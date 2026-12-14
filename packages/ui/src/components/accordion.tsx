import { Accordion as KAccordion } from "@kobalte/core/accordion";
import type { JSX } from "@solidjs/web";
import { Show, createContext, createSignal, omit, useContext } from "solid-js";
import { ChevronDownIcon } from "../icons";
import { CollapsibleExitHold, useCollapsibleAnimated } from "./collapsible";
import { cn, type KobalteAttrs } from "../lib/utils";

/*
 * Stacked sections that open one at a time (or several with `multiple`). Kobalte owns state,
 * roving arrow keys, Home and End. `default` is an inset well holding raised rows; `ghost` is
 * borderless, rows fill on hover and the open item keeps a soft fill.
 */

export type AccordionVariant = "default" | "ghost";
const AccordionVariantContext = createContext<AccordionVariant>("default");

export type AccordionProps = KobalteAttrs<Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange">> & {
  variant?: AccordionVariant;
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  /** Let several items stay open. */
  multiple?: boolean;
  /** Let the open item close when it is the only one. Default true. */
  collapsible?: boolean;
};

export function Accordion(props: AccordionProps) {
  const rest = omit(props, "class", "variant", "collapsible");
  const variant = () => props.variant ?? "default";
  return (
    <AccordionVariantContext value={variant()}>
      <KAccordion
        data-slot="accordion"
        data-variant={variant()}
        collapsible={props.collapsible ?? true}
        class={cn(
          "flex w-full flex-col gap-1",
          variant() === "default" && "frame-3xl frame-p-1 bg-background shadow-well dark:bg-input/32",
          props.class,
        )}
        {...rest}
      />
    </AccordionVariantContext>
  );
}

export type AccordionItemProps = KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>> & {
  value: string;
  disabled?: boolean;
};

export function AccordionItem(props: AccordionItemProps) {
  const rest = omit(props, "class", "children");
  const variant = useContext(AccordionVariantContext);
  // Hold a closing panel mounted until its exit has played; see CollapsibleExitHold.
  const [exiting, setExiting] = createSignal(false, { ownedWrite: true });
  return (
    <KAccordion.Item
      forceMount={exiting()}
      data-slot="accordion-item"
      class={cn(
        "group/accordion-item",
        variant === "default" &&
          "rounded-inner transition-[background-color,box-shadow] duration-calm ease-ash data-expanded:bg-card data-expanded:shadow-raised",
        variant === "ghost" && "frame-xl transition-colors duration-standard ease-ash data-expanded:bg-secondary",
        props.class,
      )}
      {...rest}
    >
      <CollapsibleExitHold onExiting={setExiting}>{props.children}</CollapsibleExitHold>
    </KAccordion.Item>
  );
}

export type AccordionTriggerProps = KobalteAttrs<Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "disabled" | "type" | "tabindex">> & {
  /** Leading icon; the panel content indents to the label when set. */
  icon?: JSX.Element;
};

/** Trigger row with an optional leading icon and a turning chevron. */
export function AccordionTrigger(props: AccordionTriggerProps) {
  const rest = omit(props, "class", "children", "icon");
  const ghost = useContext(AccordionVariantContext) === "ghost";
  return (
    <KAccordion.Header data-slot="accordion-header" class="flex text-balance">
      <KAccordion.Trigger
        data-slot="accordion-trigger"
        class={cn(
          "group/accordion-trigger flex flex-1 cursor-pointer items-center gap-2.5 rounded-inner ps-3 pe-2.5 text-start text-ui font-medium text-foreground transition-colors duration-quick outline-none select-none focus-key:focus-border data-disabled:pointer-events-none",
          ghost
            ? "min-h-9 py-1.5 hover:not-data-expanded:bg-secondary data-disabled:opacity-64"
            : "min-h-11 py-2 hover:not-data-expanded:bg-card/50 data-disabled:opacity-50",
          props.class,
        )}
        {...rest}
      >
        <Show when={props.icon}>
          <span
            data-slot="accordion-icon"
            aria-hidden="true"
            class="flex shrink-0 text-muted-foreground transition-colors duration-standard group-data-expanded/accordion-trigger:text-foreground [&_svg]:size-4"
          >
            {props.icon}
          </span>
        </Show>
        <span class="min-w-0 flex-1">{props.children}</span>
        <ChevronDownIcon
          class={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-standard ease-ash group-data-expanded/accordion-trigger:rotate-180 group-data-expanded/accordion-trigger:text-foreground motion-reduce:transition-none",
          )}
        />
      </KAccordion.Trigger>
    </KAccordion.Header>
  );
}

export type AccordionPanelProps = KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>> & {
  /** Turns prose styles back on for this panel's content inside a `typeset` container. */
  typeset?: boolean | "docs" | "reading" | "chat";
};

/** Panel with a height reveal on ease-ash while its content drops in and sharpens from a blur; it closes a step faster than it opens. */
export function AccordionPanel(props: AccordionPanelProps) {
  const rest = omit(props, "class", "children", "typeset");
  const animated = useCollapsibleAnimated();
  return (
    <KAccordion.Content
      data-slot="accordion-panel"
      class={cn(
        "group/accordion-panel overflow-hidden data-closed:animate-accordion-up data-closed:duration-standard data-closed:ease-exit data-closed:fill-mode-forwards motion-reduce:animate-none",
        animated() && "data-expanded:animate-accordion-down data-expanded:duration-calm data-expanded:ease-ash",
        props.class,
      )}
      {...rest}
    >
      <div
        data-slot="accordion-content"
        data-typeset={props.typeset === true ? "" : props.typeset || undefined}
        class={cn(
          !props.typeset && "text-ui-sm leading-5 text-muted-foreground",
          "px-3 pb-3 group-data-closed/accordion-panel:duration-standard group-data-closed/accordion-panel:animate-out group-data-closed/accordion-panel:fade-out-0 group-data-closed/accordion-panel:slide-out-to-top-1.5 group-data-closed/accordion-panel:fill-mode-forwards motion-reduce:animate-none",
          animated() && "group-data-expanded/accordion-panel:animate-reveal",
          "group-has-data-[slot=accordion-icon]/accordion-item:ps-9.5",
          props.class,
        )}
      >
        {props.children}
      </div>
    </KAccordion.Content>
  );
}
