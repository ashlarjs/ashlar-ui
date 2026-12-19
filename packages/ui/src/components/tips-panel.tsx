import type { JSX } from "@solidjs/web";
import { For, Show, createMemo, createSignal, omit } from "solid-js";
import { CheckCircleIcon } from "../icons";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { useFormatLocale, useLabels } from "./locale-provider";

/*
 * A panel of short tips, each with one action. Taking an action marks the tip as done; the list
 * scrolls inside the card.
 *
 *   <TipsPanel tips={[{ id: "search", title: "Search anything", description: <>Press <Kbd>⌘K</Kbd></>, action: "Try it" }]} />
 */

export type Tip = {
  id: string;
  title: string;
  /** A short explanation; may contain a <Kbd>. */
  description: JSX.Element;
  /** Button text. */
  action: string;
  /** Text after the action was taken, e.g. "Enabled". Default "Done". */
  doneLabel?: string;
  /** Shows the action as the solid button. Use it once, for the most important tip. */
  primary?: boolean;
  onAction?: () => void;
};

export type TipsPanelProps = Omit<JSX.HTMLAttributes<HTMLElement>, "title"> & {
  /** Default "Tips". */
  title?: string;
  tips: Tip[];
  /** Shows the Close button in the footer. */
  onClose?: () => void;
  /** Default "Close". */
  closeLabel?: string;
};


export function TipsPanel(props: TipsPanelProps) {
  const labels = useLabels("tipsPanel");
  const rest = omit(props, "title", "tips", "onClose", "closeLabel", "class");
  const [done, setDone] = createSignal<Set<string>>(new Set());
  // Tips that share an id still get their own key, so marking one never marks the other.
  const keyed = createMemo(() => {
    const seen = new Map<string, number>();
    return props.tips.map((tip) => {
      const n = seen.get(tip.id) ?? 0;
      seen.set(tip.id, n + 1);
      return { tip, key: n ? `${tip.id}#${n}` : tip.id };
    });
  });
  // Only tips still in the list count.
  const doneCount = () => keyed().filter((k) => done().has(k.key)).length;
  const title = () => props.title ?? labels().title;
  const locale = useFormatLocale();
  const count = createMemo(() => new Intl.NumberFormat(locale()));

  return (
    <section
      data-slot="tips-panel"
      aria-label={title()}
      class={cn("@container flex w-full max-w-200 flex-col frame-2xl frame-p-1.5 surface-tray", props.class)}
      {...rest}
    >
      <header class="flex items-center justify-between gap-3 px-3.5 pt-2 pb-2.5">
        <h3 dir="auto" class="m-0 text-ui font-semibold">
          {title()}
        </h3>
        <span aria-live="polite" class="text-ui-sm text-muted-foreground tabular-nums">
          {labels().progress(count().format(doneCount()), count().format(props.tips.length))}
        </span>
      </header>
      <div class="max-h-105 overflow-y-auto surface-panel">
        <ul class="m-0 grid list-none grid-cols-1 gap-px bg-border/60 p-0 @sm:grid-cols-2 @xl:grid-cols-3">
          <For each={keyed()}>
            {({ tip, key }, i) => {
              const isDone = () => done().has(key);
              return (
                <li
                  data-done={isDone() ? "" : undefined}
                  style={{ "--stagger": Math.min(i(), 12) + 2, "--stagger-step": "50ms" }}
                  class="flex animate-rise flex-col items-start gap-1.5 bg-card p-4 stagger"
                >
                  <p dir="auto" class="m-0 text-ui font-medium">
                    {tip.title}
                  </p>
                  <p dir="auto" class="m-0 mb-1.5 flex-1 text-ui-sm text-pretty text-muted-foreground">
                    {tip.description}
                  </p>
                  <Show
                    when={isDone()}
                    fallback={
                      <Button
                        size="sm"
                        variant={tip.primary ? "default" : "secondary"}
                        onClick={() => {
                          setDone((d) => new Set(d).add(key));
                          tip.onAction?.();
                        }}
                      >
                        {tip.action}
                      </Button>
                    }
                  >
                    <span role="status" class="inline-flex h-7 animate-pop items-center gap-1.5 text-ui-sm font-medium text-foreground">
                      <CheckCircleIcon class="size-4" />
                      {tip.doneLabel ?? labels().done}
                    </span>
                  </Show>
                </li>
              );
            }}
          </For>
        </ul>
      </div>
      <Show when={props.onClose}>
        <footer class="flex justify-end px-1 pt-1.5">
          <Button size="sm" variant="ghost" onClick={() => props.onClose!()}>
            {props.closeLabel ?? labels().close}
          </Button>
        </footer>
      </Show>
    </section>
  );
}
