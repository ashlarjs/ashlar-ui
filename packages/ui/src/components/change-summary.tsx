import type { JSX } from "@solidjs/web";
import { For, Show, omit } from "solid-js";
import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from "../icons";
import { cn } from "../lib/utils";
import { useLabels } from "./locale-provider";

/*
 * What moved since last time, one metric per row, in a tray with a raised card.
 *
 *   <ChangeSummary period="This week" changes={[{ label: "Visitors", change: "Up 6.1% to 18.2K", tone: "good" }]} />
 *
 * Rows rise in one after another; under reduced motion they fade.
 */

export type MetricChange = {
  label: string;
  /** What happened, in words, e.g. "Up 6.1% to 18.2K". */
  change: string;
  /** good: green arrow · bad: red arrow · neutral: grey dash. */
  tone?: "good" | "bad" | "neutral";
  /** Direction of the arrow. Defaults to up for good, down for bad. */
  direction?: "up" | "down";
};

export type ChangeSummaryProps = Omit<JSX.HTMLAttributes<HTMLElement>, "title"> & {
  /** Default "What's changed". */
  title?: string;
  /** Small text on the right of the heading, e.g. "This week". */
  period?: string;
  icon?: JSX.Element;
  changes: MetricChange[];
};

const ChangesIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
    <path d="M2.5 4h4M2.5 8h8M6.5 12h7M9.5 4h1" />
  </svg>
);

export function ChangeSummary(props: ChangeSummaryProps) {
  const labels = useLabels("changeSummary");
  const rest = omit(props, "title", "period", "icon", "changes", "class");
  const title = () => props.title ?? labels().title;
  return (
    <section
      data-slot="change-summary"
      aria-label={title()}
      class={cn("@container w-full max-w-120 frame-2xl frame-p-1.5 bg-muted text-foreground shadow-border dark:bg-surface-sunken", props.class)}
      {...rest}
    >
      <header class="flex items-center justify-between gap-3 px-4 pt-2.5 pb-2 text-ui">
        <span class="inline-flex min-w-0 items-center gap-2 font-medium">
          <span class="grid size-4 flex-none place-items-center overflow-hidden text-muted-foreground [&>img]:size-4 [&>svg]:size-4">{props.icon ?? <ChangesIcon />}</span>
          <span dir="auto" title={title()} class="min-w-0 [overflow-wrap:anywhere]">
            {title()}
          </span>
        </span>
        <Show when={props.period}>
          {/* The period shortens before it squeezes the title. */}
          <span dir="auto" title={props.period} class="max-w-1/2 min-w-0 truncate text-ui-sm text-muted-foreground">
            {props.period}
          </span>
        </Show>
      </header>
      <Show when={props.changes.length > 0}>
        <dl class="m-0 overflow-hidden rounded-inner border border-border bg-card shadow-raised">
          <For each={props.changes}>
            {(c, i) => {
              // Anything but good or bad reads as neutral, so the mark always has its tint.
              const tone = c.tone === "good" || c.tone === "bad" ? c.tone : "neutral";
              const down = (c.direction ?? (tone === "bad" ? "down" : "up")) === "down";
              return (
                <div
                  // The stagger stops after twelve rows, so a long list is all there at once.
                  style={{ "--stagger": Math.min(i(), 12) + 2, "--stagger-step": "60ms" }}
                  class="grid min-h-13 animate-rise grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] items-center gap-4 px-5 transition-colors duration-instant stagger hover:bg-muted/50 [&+&]:border-t [&+&]:border-border/60"
                >
                  <dt dir="auto" title={c.label} class="truncate text-ui font-medium">
                    {c.label}
                  </dt>
                  <dd class="m-0 flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      class={cn(
                        "grid size-5 flex-none place-items-center rounded-full [&_svg]:size-3",
                        tone === "good" && "bg-success-subtle text-success-text",
                        tone === "bad" && "bg-destructive-subtle text-destructive-text",
                        tone === "neutral" && "bg-muted text-muted-foreground",
                      )}
                    >
                      {tone === "neutral" ? <MinusIcon /> : down ? <ArrowDownIcon /> : <ArrowUpIcon />}
                    </span>
                    <span dir="auto" title={c.change} class="min-w-0 truncate text-ui text-muted-foreground">
                      {c.change}
                    </span>
                  </dd>
                </div>
              );
            }}
          </For>
        </dl>
      </Show>
    </section>
  );
}
