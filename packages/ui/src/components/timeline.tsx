import type { JSX, ValidComponent } from "@solidjs/web";
import { dynamic } from "@solidjs/web";
import { Show, children, createMemo, omit } from "solid-js";
import { LinkIcon } from "../icons";
import { cn } from "../lib/utils";
import { useLabels } from "./locale-provider";

/*
 * A vertical schedule: a time column, a dot on a hairline, the content and an optional trailing
 * action per entry.
 *
 *   <Timeline>
 *     <TimelineItem time="09:00" action={<Button size="xs" variant="ghost">Delete</Button>}>
 *       <TimelineTitle>Daily digest</TimelineTitle>
 *       <TimelineDescription>Every weekday</TimelineDescription>
 *     </TimelineItem>
 *   </Timeline>
 *
 * A changelog adds header actions and anchored titles: `<TimelineTitle anchor as="h2">Version 2.0</TimelineTitle>`.
 */

export type TimelineProps = JSX.HTMLAttributes<HTMLOListElement> & {
  /** Header controls above the entries, aligned to the end, such as a Subscribe or feed link. */
  actions?: JSX.Element;
};

export function Timeline(props: TimelineProps) {
  const rest = omit(props, "class", "actions");
  return (
    <Show when={props.actions} fallback={<ol data-slot="timeline" class={cn("flex min-w-0 flex-col", props.class)} {...rest} />}>
      <div data-slot="timeline-root" class={cn("flex min-w-0 flex-col gap-4", props.class)}>
        <div data-slot="timeline-header" class="flex min-w-0 flex-wrap items-center justify-end gap-2">
          {props.actions}
        </div>
        <ol data-slot="timeline" class="flex min-w-0 flex-col" {...rest} />
      </div>
    </Show>
  );
}

export type TimelineTone = "default" | "primary" | "success" | "warning" | "destructive";
const DOT_TONE: Record<TimelineTone, string> = {
  default: "bg-muted-foreground/48",
  primary: "bg-primary ring-4 ring-primary/16",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
};

export type TimelineItemProps = Omit<JSX.LiHTMLAttributes<HTMLLIElement>, "title"> & {
  /** Text in the time column ("09:00", "Mon"). Leave it out on every item to drop the column. */
  time?: JSX.Element;
  /** A quieter second line under the time, such as a date. */
  timeDetail?: JSX.Element;
  /** Dot colour; `primary` marks the current or next entry. */
  tone?: TimelineTone;
  /** Trailing control (a menu, a delete button), aligned with the first line. */
  action?: JSX.Element;
};

/** One entry. Children are its content: a title and description, or a card. */
export function TimelineItem(props: TimelineItemProps) {
  const rest = omit(props, "class", "time", "timeDetail", "tone", "action", "children");
  const hasTime = () => props.time != null && props.time !== false;
  // `action` holds JSX: every read of the prop builds new elements, and during hydration each extra
  // build claims server nodes it can't find. Read it once, here.
  const action = createMemo(() => props.action);
  const hasAction = () => action() != null && action() !== false;
  return (
    <li
      data-slot="timeline-item"
      data-tone={props.tone ?? "default"}
      class={cn(
        "group/timeline-item grid min-w-0 gap-x-3",
        hasTime()
          ? hasAction()
            ? "grid-cols-[var(--timeline-time,3.5rem)_0.5rem_minmax(0,1fr)_auto]"
            : "grid-cols-[var(--timeline-time,3.5rem)_0.5rem_minmax(0,1fr)]"
          : hasAction()
            ? "grid-cols-[0.5rem_minmax(0,1fr)_auto]"
            : "grid-cols-[0.5rem_minmax(0,1fr)]",
        props.class,
      )}
      {...rest}
    >
      <Show when={hasTime()}>
        <div data-slot="timeline-time" class="flex min-w-0 flex-col items-end pt-px text-end">
          <span class="text-ui-sm leading-5 text-muted-foreground tabular-nums">{props.time}</span>
          <Show when={props.timeDetail}>
            <span class="text-ui-xs text-muted-foreground/72 tabular-nums">{props.timeDetail}</span>
          </Show>
        </div>
      </Show>
      {/* The hairline runs from this dot to the next; it starts at the first dot and stops at the last. */}
      <div aria-hidden="true" data-slot="timeline-rail" class="relative flex justify-center">
        <span class="absolute top-0 bottom-0 w-px bg-border group-first/timeline-item:top-2.5 group-last/timeline-item:bottom-auto group-last/timeline-item:h-2.5 group-only/timeline-item:hidden" />
        <span data-slot="timeline-dot" class={cn("relative mt-1.75 size-2 shrink-0 rounded-full", DOT_TONE[props.tone ?? "default"])} />
      </div>
      <div data-slot="timeline-content" class="flex min-w-0 flex-col gap-0.5 pb-5 group-last/timeline-item:pb-0">
        {props.children}
      </div>
      <Show when={hasAction()}>
        <div data-slot="timeline-action" class="flex h-5 items-center">
          {action()}
        </div>
      </Show>
    </li>
  );
}

export type TimelineTitleProps = JSX.HTMLAttributes<HTMLDivElement> & {
  /** Render as another element, e.g. `"h2"` when entries are sections of the page. */
  as?: ValidComponent;
  /**
   * Gives the title an id and a link to it that shows on hover and focus. `true` derives the id from
   * the title's text; a string is the id. An `id` prop wins over both.
   */
  anchor?: boolean | string;
};

/** Plain text of resolved children, for the id and the link's name. */
function textOf(node: unknown): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (typeof Node !== "undefined" && node instanceof Node) return node.textContent ?? "";
  return "";
}

/** Lowercase, letters and digits of any script, joined by hyphens. */
function slugify(text: string) {
  return text.toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
}

/** The entry's title. */
export function TimelineTitle(props: TimelineTitleProps) {
  const labels = useLabels("timeline");
  const rest = omit(props, "class", "as", "anchor", "id", "children");
  const Tag = dynamic(() => props.as ?? "div");
  const resolved = children(() => props.children);
  const text = () => textOf(resolved());
  const anchorId = () => (props.anchor ? (props.id ?? (typeof props.anchor === "string" ? props.anchor : slugify(text()))) : props.id);
  return (
    <Tag
      data-slot="timeline-title"
      id={anchorId() || undefined}
      data-anchor={props.anchor ? "" : undefined}
      class={cn("group/timeline-title text-ui leading-5 font-medium", props.class)}
      {...rest}
    >
      {resolved()}
      <Show when={props.anchor && anchorId()}>
        <a
          href={`#${anchorId()}`}
          aria-label={labels().linkTo(String(text() || anchorId()))}
          data-slot="timeline-anchor"
          class="ms-1 inline-flex size-6 items-center justify-center rounded-md align-middle text-muted-foreground opacity-0 outline-none transition-[opacity,color,background-color] duration-quick group-hover/timeline-title:opacity-100 hover:bg-muted hover:text-foreground focus-key:opacity-100 focus-key:focus-border pointer-coarse:opacity-48 [&_svg]:size-4"
        >
          <LinkIcon />
        </a>
      </Show>
    </Tag>
  );
}

export function TimelineDescription(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="timeline-description" class={cn("text-ui-sm text-pretty text-muted-foreground", props.class)} {...rest} />;
}
