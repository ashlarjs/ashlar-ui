import { cn } from "../lib/utils";
import { NativeCollapsible } from "./collapsible";
import { ChevronDownIcon } from "../icons";
import { For } from "solid-js";

export type RunTransitProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  from: string;
  to: string;
  fraction: number;
  remaining: string;
  stops: readonly string[];
};
export function RunTransit(p: RunTransitProps) {
  const fraction = () => (Number.isFinite(p.fraction) ? Math.max(0, Math.min(1, p.fraction)) : 0);
  return (
    <section
      data-visualization=""
      data-slot="run-transit"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <div class="flex justify-between gap-3">
        <strong>{p.from}</strong>
        <span>{p.remaining}</span>
        <strong>{p.to}</strong>
      </div>
      <div
        role="progressbar"
        aria-label={p.title}
        aria-valuenow={Math.round(fraction() * 100)}
        class="relative mx-2 my-2 h-1 rounded-full bg-muted"
      >
        <div
          class="relative h-full rounded-full bg-primary motion-safe:transition-[width]"
          style={{ width: fraction() * 100 + "%" }}
        >
          <span class="absolute -end-2 -top-1.5 size-4 rounded-md bg-primary ring-2 ring-background" />
        </div>
      </div>
      <NativeCollapsible
        triggerClass="h-auto min-h-8 w-full justify-between text-start text-ui-sm font-normal cursor-pointer gap-2"
        trigger={
          <>
            <span class="min-w-0 flex-1">
              {Math.round(fraction() * 100)}% · {p.from} → {p.to}
            </span>
            <ChevronDownIcon class="size-3.5 shrink-0 text-muted-foreground motion-safe:transition-transform group-open/disclosure:rotate-180" />
          </>
        }
      >
        <ol>
          <For each={p.stops}>{(s) => <li>↳ {s}</li>}</For>
        </ol>
      </NativeCollapsible>
    </section>
  );
}
