import type { JSX } from "@solidjs/web";
import { createEffect, createSignal, omit } from "solid-js";
import { cn } from "../lib/utils";

/*
 * Semantic HTML table for reference content, summaries and wide scrollable grids.
 *
 * `variant="surface"` (default) frames the table in a rounded hairline surface with a subtle header
 * band and horizontal row hairlines (`default` drops the frame and header fill; `grid` adds vertical
 * hairlines). Supports compact `sm` sizing, a wrap toggle, edge scroll fades, sticky headers, pinned
 * start / end columns, footer totals and captions.
 *
 *   <SimpleTable>
 *     <SimpleTableHeader><SimpleTableRow><SimpleTableHead>Symbol</SimpleTableHead>…</SimpleTableRow></SimpleTableHeader>
 *     <SimpleTableBody><SimpleTableRow><SimpleTableCell variant="code">AAPL</SimpleTableCell>…</SimpleTableRow></SimpleTableBody>
 *   </SimpleTable>
 *
 * Cells honour the `align` attribute Markdown tables emit, and bare `<code>` in body text gets the
 * inline-code pill, so the parts can render MDX tables as they are.
 */

/** Marks the scroll container's edges and overflow as data attributes the CSS reads. */
function trackScrollEdges(container: HTMLDivElement) {
  const update = () => {
    const offset = Math.abs(container.scrollLeft);
    const max = Math.max(0, container.scrollWidth - container.clientWidth);
    const overflowing = max > 0.5 || container.scrollHeight - container.clientHeight > 0.5;
    container.toggleAttribute("data-scrolled-start", offset > 0.5);
    container.toggleAttribute("data-scrolled-end", offset < max - 0.5);
    container.toggleAttribute("data-scrolled-top", container.scrollTop > 0.5);
    container.toggleAttribute("data-overflowing", overflowing);
    // A scrolling region must be reachable from the keyboard.
    if (overflowing) container.tabIndex = 0;
    else container.removeAttribute("tabindex");
  };
  update();
  container.addEventListener("scroll", update, { passive: true });
  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(update) : null;
  observer?.observe(container);
  const table = container.firstElementChild;
  if (table) observer?.observe(table);
  return () => {
    container.removeEventListener("scroll", update);
    observer?.disconnect();
  };
}

/*
 * The floor for body-text cells, set as --simple-table-cell-min. `auto` floors them only on small
 * screens: short tables fit a reading column on desktop, and a phone scrolls a table sideways
 * instead of squeezing its prose.
 */
const cellMinWidths = {
  auto: "[--simple-table-cell-min:0px] max-sm:[--simple-table-cell-min:8rem]",
  always: "[--simple-table-cell-min:8rem]",
  none: "[--simple-table-cell-min:0px]",
} as const;

export type SimpleTableVariant = "surface" | "default" | "grid";
export type SimpleTableSize = "default" | "sm";

const FRAMED =
  "frame-xl overflow-hidden p-px shadow-border [--table-bg:var(--card)] [--table-head-bg:color-mix(in_oklab,var(--foreground)_3.5%,var(--table-bg))] bg-(--table-bg)";

const frameVariants: Record<SimpleTableVariant, string> = {
  surface: FRAMED,
  default: "bg-transparent",
  grid: FRAMED,
};

const sizeClasses: Record<SimpleTableSize, string> = {
  sm: "[--table-cell-px:calc(var(--spacing)*2.5)] [--table-cell-py:calc(var(--spacing)*1.5)] [--table-head-h:calc(var(--spacing)*8)]",
  default:
    "[--table-cell-px:calc(var(--spacing)*3.5)] [--table-cell-py:calc(var(--spacing)*2.5)] [--table-head-h:calc(var(--spacing)*10)]",
};

const tableLayoutVariants: Record<SimpleTableVariant, string> = {
  surface: "border-separate border-spacing-0",
  default: "border-separate border-spacing-0",
  grid: cn(
    "border-separate border-spacing-0",
    "[&>thead>tr>th]:border-e [&>thead>tr>th]:border-border [&>thead>tr>th:last-child]:border-e-0",
    "[&>tbody>tr>td]:border-e [&>tbody>tr>td]:border-border [&>tbody>tr>td:last-child]:border-e-0",
    "[&>tfoot>tr>*]:border-e [&>tfoot>tr>*]:border-border [&>tfoot>tr>*:last-child]:border-e-0",
  ),
};

export type SimpleTableProps = JSX.HTMLAttributes<HTMLTableElement> & {
  /** Class for the scrolling surface around the table. */
  containerClass?: string;
  /** Receives the scrollable inner viewport element. */
  containerRef?: (el: HTMLDivElement) => void;
  /** Minimum width of body-text cells: `auto` 8rem on small screens only, `always` 8rem, `none` no floor. */
  cellMinWidth?: keyof typeof cellMinWidths;
  /** `surface` (default): framed, row hairlines, header band. `default`: unframed. `grid`: framed with vertical dividers. */
  variant?: SimpleTableVariant;
  /** Cell padding and header height. */
  size?: SimpleTableSize;
  /** Wrap cell contents onto several lines. Default true; false keeps rows to one line and scrolls. */
  wrap?: boolean;
  /** Fade the horizontal overflow edges (when no column is pinned). Default true. */
  scrollFade?: boolean;
  /** Keep the header pinned while scrolling vertically. */
  stickyHeader?: boolean;
};

export function SimpleTable(props: SimpleTableProps) {
  const rest = omit(
    props,
    "class", "containerClass", "containerRef", "cellMinWidth", "variant", "size", "wrap", "scrollFade", "stickyHeader",
  );
  const variant = () => props.variant ?? "surface";
  const size = () => props.size ?? "default";
  const framed = () => variant() !== "default";
  const [scroller, setScroller] = createSignal<HTMLDivElement>();
  createEffect(scroller, (el) => (el ? trackScrollEdges(el) : undefined));

  return (
    <div
      data-slot="simple-table-container"
      data-variant={variant()}
      data-size={size()}
      data-cell-min-width={props.cellMinWidth ?? "auto"}
      data-nowrap={props.wrap === false ? "" : undefined}
      class={cn(
        "group/table relative flex w-full min-w-0 flex-col",
        "[--table-bg:var(--background)] [--table-hover:color-mix(in_oklab,var(--foreground)_3%,var(--table-bg))] [--table-selected:color-mix(in_oklab,var(--foreground)_6%,var(--table-bg))] in-data-[slot=card]:[--table-bg:var(--card)]",
        frameVariants[variant()],
        sizeClasses[size()],
        cellMinWidths[props.cellMinWidth ?? "auto"],
        props.containerClass,
      )}
    >
      <div
        ref={(el) => {
          setScroller(el);
          props.containerRef?.(el);
        }}
        data-slot="simple-table-scroll"
        data-sticky-header={props.stickyHeader ? "" : undefined}
        class={cn(
          "relative min-h-0 w-full shrink scroll-p-1 overflow-x-auto overscroll-x-none outline-none [--fade-end:0px] [--fade-start:0px] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-sticky-header:overflow-y-auto",
          framed() ? "rounded-inner" : "rounded-lg",
          props.scrollFade !== false &&
            "not-has-[[data-pinned]]:mask-[linear-gradient(to_right,transparent,black_var(--fade-start),black_calc(100%-var(--fade-end)),transparent)] data-scrolled-end:[--fade-end:calc(var(--spacing)*8)] data-scrolled-start:[--fade-start:calc(var(--spacing)*8)]",
        )}
      >
        <table
          data-slot="simple-table"
          data-variant={variant()}
          data-size={size()}
          class={cn("w-full caption-bottom text-start text-ui", tableLayoutVariants[variant()], props.class)}
          {...rest}
        />
      </div>
    </div>
  );
}

export function SimpleTableHeader(props: JSX.HTMLAttributes<HTMLTableSectionElement>) {
  const rest = omit(props, "class");
  return (
    <thead
      data-slot="simple-table-header"
      class={cn("text-muted-foreground [&_tr]:bg-transparent [&_tr]:hover:bg-transparent", props.class)}
      {...rest}
    />
  );
}

export function SimpleTableBody(props: JSX.HTMLAttributes<HTMLTableSectionElement>) {
  const rest = omit(props, "class");
  return <tbody data-slot="simple-table-body" class={cn("[&>tr:last-child>*]:border-b-0", props.class)} {...rest} />;
}

export function SimpleTableFooter(props: JSX.HTMLAttributes<HTMLTableSectionElement>) {
  const rest = omit(props, "class");
  return (
    <tfoot
      data-slot="simple-table-footer"
      class={cn(
        "font-medium [&>tr>*]:border-t [&>tr>*]:border-b-0 [&>tr>*]:border-border [&>tr>*]:bg-(--table-head-bg,var(--table-bg))",
        props.class,
      )}
      {...rest}
    />
  );
}

export function SimpleTableRow(props: JSX.HTMLAttributes<HTMLTableRowElement>) {
  const rest = omit(props, "class");
  return (
    <tr
      data-slot="simple-table-row"
      class={cn(
        "group/table-row bg-(--table-bg) align-middle transition-colors duration-150 hover:bg-(--table-hover) data-[state=selected]:bg-(--table-selected)",
        props.class,
      )}
      {...rest}
    />
  );
}

export type SimpleTableAlign = "start" | "end" | "left" | "center" | "right" | "justify" | "char";

/**
 * `align` is logical: `start` and `end` follow the writing direction. The Markdown values work too:
 * `left`, `center` and `right` map to start, center and end. `char` falls back to start. A flex
 * child (a row of buttons) is justified to the same edge.
 */
const alignClass = (align: string | undefined) =>
  align === "center"
    ? "text-center [&>.flex]:justify-center"
    : align === "right" || align === "end"
      ? "text-end tabular-nums [&>.flex]:justify-end"
      : align === "justify"
        ? "text-justify"
        : "text-start [&>.flex]:justify-start";

/*
 * Bare `<code>` (what Markdown writes) gets the inline-code chip. `:where()` keeps it at element
 * weight, and `:not([class])` leaves code you style yourself alone.
 */
const inlineCode =
  "[:where(&)_code:not([class])]:rounded-full [:where(&)_code:not([class])]:bg-fill-active [:where(&)_code:not([class])]:px-2 [:where(&)_code:not([class])]:py-0.5 [:where(&)_code:not([class])]:font-mono [:where(&)_code:not([class])]:text-ui-sm [:where(&)_code:not([class])]:text-foreground [:where(&)_code:not([class])]:whitespace-nowrap [:where(&)_code:not([class])]:break-normal";

const cellBase =
  "border-b border-border group-data-nowrap/table:whitespace-nowrap group-data-[variant=surface]/table:first:ps-4 group-data-[variant=surface]/table:last:pe-4 group-data-[variant=grid]/table:first:ps-4 group-data-[variant=grid]/table:last:pe-4";

const cellPinned =
  "data-pinned:sticky data-pinned:z-10 data-pinned:has-[:focus-visible]:z-30 data-pinned:bg-(--table-bg) group-hover/table-row:data-pinned:bg-(--table-hover) group-data-[state=selected]/table-row:data-pinned:bg-(--table-selected) data-[pinned=start]:start-(--pin-offset,0px) data-[pinned=end]:end-(--pin-offset,0px)";

const cellPinnedEdge =
  "data-pinned-edge:after:pointer-events-none data-pinned-edge:after:absolute data-pinned-edge:after:inset-y-0 data-pinned-edge:after:hidden data-pinned-edge:after:w-4 data-[pinned=start]:data-pinned-edge:after:-end-4 data-[pinned=start]:data-pinned-edge:after:bg-linear-to-r data-[pinned=start]:data-pinned-edge:after:from-foreground/6 data-[pinned=start]:data-pinned-edge:after:to-transparent data-[pinned=end]:data-pinned-edge:after:-start-4 data-[pinned=end]:data-pinned-edge:after:bg-linear-to-l data-[pinned=end]:data-pinned-edge:after:from-foreground/6 data-[pinned=end]:data-pinned-edge:after:to-transparent in-data-scrolled-start:data-[pinned=start]:data-pinned-edge:after:block in-data-scrolled-end:data-[pinned=end]:data-pinned-edge:after:block";

const pinnedClasses = (pinned: "start" | "end" | undefined, edge: boolean | undefined) =>
  cn(pinned && cellPinned, pinned && edge && cellPinnedEdge);

export type SimpleTableHeadProps = Omit<JSX.ThHTMLAttributes<HTMLTableCellElement>, "align"> & {
  align?: SimpleTableAlign;
  pinned?: "start" | "end";
  /** Draw a soft shadow on the pinned column's inner edge while content scrolls under it. */
  pinnedEdge?: boolean;
};

export function SimpleTableHead(props: SimpleTableHeadProps) {
  const rest = omit(props, "class", "align", "pinned", "pinnedEdge");
  return (
    <th
      data-slot="simple-table-head"
      data-align={props.align}
      data-pinned={props.pinned}
      data-pinned-edge={props.pinnedEdge ? "" : undefined}
      class={cn(
        cellBase,
        "h-(--table-head-h) bg-(--table-head-bg,var(--table-bg)) px-(--table-cell-px) py-(--table-cell-py) font-medium text-muted-foreground",
        "in-data-scrolled-top:shadow-[inset_0_-1px_0_var(--border)] in-data-sticky-header:sticky in-data-sticky-header:top-0 in-data-sticky-header:z-20",
        props.pinned && "data-pinned:bg-(--table-head-bg,var(--table-bg)) in-data-sticky-header:data-pinned:z-40!",
        pinnedClasses(props.pinned, props.pinnedEdge),
        alignClass(props.align),
        inlineCode,
        props.class,
      )}
      {...rest}
    />
  );
}

const cellVariants = {
  /** Body text. Wraps between words; the table's `cellMinWidth` sets its floor. */
  default: cn("min-w-(--simple-table-cell-min,0px) text-foreground empty:min-w-0", inlineCode),
  /** Names: symbols, props, tokens. */
  code: "font-mono text-ui-sm whitespace-nowrap text-foreground",
  /** Secondary names. */
  "code-muted": "font-mono text-ui-sm whitespace-nowrap text-muted-foreground",
  /** Types and values that can be long. */
  type: "max-w-64 font-mono text-ui-sm break-words text-foreground",
  /** Values that line up: prices, sizes, counts. */
  numeric: cn("whitespace-nowrap text-foreground tabular-nums", inlineCode),
} as const;

export type SimpleTableCellProps = Omit<JSX.TdHTMLAttributes<HTMLTableCellElement>, "align"> & {
  variant?: keyof typeof cellVariants;
  align?: SimpleTableAlign;
  pinned?: "start" | "end";
  pinnedEdge?: boolean;
};

export function SimpleTableCell(props: SimpleTableCellProps) {
  const rest = omit(props, "class", "variant", "align", "pinned", "pinnedEdge");
  return (
    <td
      data-slot="simple-table-cell"
      data-variant={props.variant ?? "default"}
      data-align={props.align}
      data-pinned={props.pinned}
      data-pinned-edge={props.pinnedEdge ? "" : undefined}
      class={cn(
        cellBase,
        "px-(--table-cell-px) py-(--table-cell-py)",
        pinnedClasses(props.pinned, props.pinnedEdge),
        props.align && alignClass(props.align),
        cellVariants[props.variant ?? "default"],
        props.class,
      )}
      {...rest}
    />
  );
}

export function SimpleTableCaption(props: JSX.HTMLAttributes<HTMLTableCaptionElement>) {
  const rest = omit(props, "class");
  return (
    <caption
      data-slot="simple-table-caption"
      class={cn(
        "mt-3 text-ui text-muted-foreground",
        "group-data-[variant=surface]/table:mt-0 group-data-[variant=surface]/table:border-t group-data-[variant=surface]/table:border-border group-data-[variant=surface]/table:bg-(--table-bg) group-data-[variant=surface]/table:px-4 group-data-[variant=surface]/table:py-2.5 group-data-[variant=surface]/table:text-start",
        "group-data-[variant=grid]/table:mt-0 group-data-[variant=grid]/table:border-t group-data-[variant=grid]/table:border-border group-data-[variant=grid]/table:bg-(--table-bg) group-data-[variant=grid]/table:px-4 group-data-[variant=grid]/table:py-2.5 group-data-[variant=grid]/table:text-start",
        props.class,
      )}
      {...rest}
    />
  );
}
