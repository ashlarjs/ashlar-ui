import { Collapsible as KCollapsible } from "@kobalte/core/collapsible";
import type { JSX } from "@solidjs/web";
import { For, Show, createMemo, createSignal, omit } from "solid-js";
import { createExitHold } from "../lib/presence";
import { CheckIcon, ChevronDownIcon } from "../icons";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { Menu, MenuContent, MenuRadioGroup, MenuRadioItem, MenuTrigger } from "./menu";
import { useLabels } from "./locale-provider";

/*
 * A suggestion card with a confidence signal, alternatives and one-click accept. Fold it away, pick
 * an alternative instead, accept and undo.
 *
 *   <SmartRecommendation options={[{ id: "inc", label: "Incremental sync", reason: "…", signal: 3 }, …]} />
 */

export type Recommendation = {
  id: string;
  /** A short name, used in the accept button, e.g. "Incremental sync". */
  label: string;
  /** One sentence why, shown in the card. */
  reason: JSX.Element;
  /** 0 = no signal, 1 = weak, 2 = good, 3 = strong. */
  signal: 0 | 1 | 2 | 3;
};

export type SmartRecommendationProps = Omit<JSX.HTMLAttributes<HTMLElement>, "title"> & {
  /** Default "Smart recommendation". */
  title?: string;
  /** The first entry is the recommendation; the rest are offered as alternatives. */
  options: Recommendation[];
  onAccept?: (option: Recommendation) => void;
  onUndo?: (option: Recommendation) => void;
  /** Default true. */
  defaultOpen?: boolean;
};

/** Any signal outside 0–3 reads as the nearest valid level, NaN as no signal. */
const level = (s: unknown) => {
  const n = Math.round(Number(s));
  return Number.isFinite(n) ? Math.min(3, Math.max(0, n)) : 0;
};
/** "Incremental sync" → "incremental sync", but "AWS backup" and "S3 sync" keep their capitals. */

function Bars(props: { level: number; class?: string }) {
  return (
    <span aria-hidden="true" class={cn("inline-flex h-3 items-end gap-0.5", props.class)}>
      <For each={[1, 2, 3]}>
        {(n) => (
          <span
            class={cn("w-0.75 rounded-full", n === 1 ? "h-1.5" : n === 2 ? "h-2.25" : "h-3", props.level >= n ? "bg-current" : "bg-current opacity-25")}
          />
        )}
      </For>
    </span>
  );
}

const SparkIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="size-4 flex-none">
    <path d="M9 3.5H4A1.5 1.5 0 0 0 2.5 5v7A1.5 1.5 0 0 0 4 13.5h7a1.5 1.5 0 0 0 1.5-1.5V8" />
    <path d="M12.5 1.5v4M10.5 3.5h4" />
  </svg>
);

export function SmartRecommendation(props: SmartRecommendationProps) {
  const labels = useLabels("smartRecommendation");
  const rest = omit(props, "title", "options", "onAccept", "onUndo", "defaultOpen", "class");
  const title = () => props.title ?? labels().title;
  // By position, so two options with the same id stay apart.
  const [chosen, setChosen] = createSignal(0);
  const [accepted, setAccepted] = createSignal<number | null>(null);
  const [open, setOpen] = createSignal(props.defaultOpen ?? true);
  const exiting = createExitHold(open);
  const at = () => (chosen() < props.options.length ? chosen() : 0);
  const current = createMemo(() => props.options[at()]);
  const done = () => accepted() === at();
  const signal = () => level(current()?.signal);

  return (
    <Show when={current()}>
      {(cur) => (
        <section
          data-slot="smart-recommendation"
          data-accepted={done() ? "" : undefined}
          aria-label={title()}
          class={cn("@container w-full max-w-120 frame-2xl frame-p-1.5 surface-tray", props.class)}
          {...rest}
        >
          <KCollapsible open={open()} onOpenChange={setOpen} forceMount={exiting()} class="surface-panel">
            <KCollapsible.Trigger class="group/head flex w-full cursor-pointer items-center gap-2 rounded-inner px-4 py-3 text-start text-ui font-medium outline-none focus-key:focus-border">
              <span class="text-muted-foreground">
                <SparkIcon />
              </span>
              <span dir="auto" title={title()} class="min-w-0 flex-1 truncate">
                {title()}
              </span>
              <Show when={at() !== 0}>
                <span class="rounded-full bg-muted px-2 py-0.5 text-ui-xs font-medium text-muted-foreground">{labels().alternative}</span>
              </Show>
              <ChevronDownIcon class="size-4 text-muted-foreground transition-transform duration-standard ease-ash group-data-expanded/head:rotate-180 motion-reduce:transition-none" />
            </KCollapsible.Trigger>
            <KCollapsible.Content class="overflow-hidden data-closed:animate-collapsible-up data-closed:duration-quick data-closed:ease-exit data-closed:fill-mode-forwards data-expanded:animate-collapsible-down data-expanded:duration-standard data-expanded:ease-ash">
              <Show when={at() + 1} keyed>
                <p dir="auto" class="m-0 animate-rise px-4 pb-4 text-ui text-pretty text-muted-foreground">
                  {cur().reason}
                </p>
              </Show>
            </KCollapsible.Content>
          </KCollapsible>
          <footer class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-2.5 pt-2 pb-1">
            <span
              title={[labels().noSignal, labels().weakSignal, labels().goodSignal, labels().strongSignal][signal()]}
              class={cn(
                "inline-flex items-center gap-2 text-ui-sm",
                signal() === 3 ? "text-success-text" : signal() === 2 ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <Bars level={signal()} />
              {[labels().noSignal, labels().weakSignal, labels().goodSignal, labels().strongSignal][signal()]}
            </span>
            <div class="ms-auto flex min-w-0 items-center gap-1.5">
              <Show when={props.options.length > 1 && !done()}>
                <Menu side="top" align="end">
                  <MenuTrigger as={Button} variant="ghost" size="sm">
                    {labels().alternatives}
                  </MenuTrigger>
                  <MenuContent class="min-w-64">
                    <MenuRadioGroup
                      value={String(at())}
                      onChange={(v) => {
                        setChosen(Number(v));
                        setOpen(true);
                      }}
                    >
                      <For each={props.options}>
                        {(o, i) => (
                          <MenuRadioItem value={String(i())} closeOnSelect textValue={o.label} class="gap-3">
                            <span class="flex min-w-0 flex-1 items-center gap-2">
                              <span dir="auto" title={o.label} class="truncate">
                                {o.label}
                              </span>
                              <Show when={i() === 0}>
                                <span class="flex-none rounded-full bg-muted px-1.5 text-ui-2xs font-medium text-muted-foreground">{labels().recommended}</span>
                              </Show>
                            </span>
                            <span class="sr-only">{[labels().noSignal, labels().weakSignal, labels().goodSignal, labels().strongSignal][level(o.signal)]}</span>
                            <Bars level={level(o.signal)} class="text-muted-foreground" />
                          </MenuRadioItem>
                        )}
                      </For>
                    </MenuRadioGroup>
                  </MenuContent>
                </Menu>
              </Show>
              <Show
                when={done()}
                fallback={
                  <Button
                    size="sm"
                    title={labels().accept(cur().label)}
                    class="min-w-0"
                    onClick={() => {
                      setAccepted(at());
                      props.onAccept?.(cur());
                    }}
                  >
                    <span class="truncate">{labels().accept(cur().label)}</span>
                  </Button>
                }
              >
                <span role="status" class="inline-flex min-w-0 animate-pop items-center gap-1.5 text-ui-sm font-medium text-foreground">
                  <CheckIcon class="size-3.5 flex-none" />
                  <span class="truncate" title={labels().accepted(cur().label)}>
                    {labels().accepted(cur().label)}
                  </span>
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setAccepted(null);
                    props.onUndo?.(cur());
                  }}
                >
                  {labels().undo}
                </Button>
              </Show>
            </div>
          </footer>
        </section>
      )}
    </Show>
  );
}
