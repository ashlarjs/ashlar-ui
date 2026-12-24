import { cn } from "../lib/utils";
import { ContinuousSlider } from "./slider";
import { NativeCollapsible } from "./collapsible";
import { ChevronDownIcon } from "../icons";
import { For } from "solid-js";

export type RerankListProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  items: readonly { label: string; similarity: number; relevance: number; excerpt: string }[];
  threshold: number;
  onChange: (n: number) => void;
  cutoff: string;
};
export function RerankList(p: RerankListProps) {
  const rows = () => [...p.items].sort((a, b) => b.relevance - a.relevance);
  return (
    <section
      data-visualization=""
      data-slot="rerank-list"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <div>
        {p.cutoff} · {p.threshold}
        <ContinuousSlider
          aria-label={p.cutoff}
          min={0}
          max={1}
          step={0.01}
          value={p.threshold}
          onChange={(v) => p.onChange(v)}
        />
      </div>
      <For each={rows()}>
        {(n) => (
          <NativeCollapsible
            data-muted={n.relevance < p.threshold}
            class="data-[muted=true]:text-muted-foreground"
            triggerClass="h-auto min-h-8 w-full justify-between text-start text-ui-sm font-normal cursor-pointer py-1 gap-2"
            trigger={
              <>
                <span class="min-w-0 flex-1">
                  {n.relevance >= p.threshold ? "✓ " : "− "}
                  {n.label} · {n.similarity} → {n.relevance}
                </span>
                <ChevronDownIcon class="size-3.5 shrink-0 text-muted-foreground motion-safe:transition-transform group-open/disclosure:rotate-180" />
              </>
            }
          >
            <p>{n.excerpt}</p>
          </NativeCollapsible>
        )}
      </For>
    </section>
  );
}
