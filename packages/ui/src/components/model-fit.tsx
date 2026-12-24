import { cn } from "../lib/utils";
import { SegmentedControl } from "./segmented-control";
import { For, createSignal } from "solid-js";

export type ModelFitProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  capacity: number;
  models: readonly { name: string; sizes: Record<string, number> }[];
  precisions: readonly string[];
  format: (v: number) => string;
};
export function ModelFit(p: ModelFitProps) {
  const [choice, set] = createSignal(0);
  return (
    <section
      data-visualization=""
      data-slot="model-fit"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <SegmentedControl
        size="sm"
        pill={false}
        ariaLabel={p.title}
        value={String(choice())}
        options={p.precisions.map((item, i) => ({ value: String(i), label: item }))}
        onChange={(v) => set(Number(v))}
      />
      <For each={p.models}>
        {(model) => {
          const n = () => model.sizes[p.precisions[choice()]];
          return (
            <div class="grid gap-1">
              <span>
                {model.name} · {Number.isFinite(n()) ? p.format(n()) : "—"}{" "}
                {n() > p.capacity ? "!" : ""}
              </span>
              <div class="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  class="h-full rounded-full bg-success data-[over=true]:bg-destructive motion-safe:transition-[width,height,top,left,opacity,background-color,transform]"
                  data-over={n() > p.capacity}
                  style={{
                    width:
                      (n() > 0 && p.capacity > 0 ? Math.min(100, (n() / p.capacity) * 100) : 0) +
                      "%",
                  }}
                />
              </div>
            </div>
          );
        }}
      </For>
    </section>
  );
}
