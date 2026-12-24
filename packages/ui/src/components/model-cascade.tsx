import { cn } from "../lib/utils";
import { Button } from "./button";
import { Show, For, createSignal } from "solid-js";

export type ModelCascadeProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  stages: readonly { label: string; threshold: number }[];
  items: readonly { id: string; label: string; scores: number[] }[];
};
export function ModelCascade(p: ModelCascadeProps) {
  const [id, pick] = createSignal<string>();
  const stage = (v: ModelCascadeProps["items"][number]) => {
    const n = p.stages.findIndex(
      (s, i) => Number.isFinite(v.scores[i]) && v.scores[i] >= s.threshold,
    );
    return n < 0 ? p.stages.length - 1 : n;
  };
  const active = () => p.items.find((n) => n.id === id());
  return (
    <section
      data-visualization=""
      data-slot="model-cascade"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <For each={p.stages}>
        {(s, i) => (
          <div class="grid gap-2">
            <strong>
              {s.label} · {p.items.filter((n) => stage(n) === i()).length}
            </strong>
            <div class="flex flex-wrap gap-1">
              <For each={p.items.filter((n) => stage(n) === i())}>
                {(v) => (
                  <Button
                    size="sm"
                    variant="ghost"
                    type="button"
                    class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                    aria-pressed={v.id === id() ? "true" : "false"}
                    aria-label={v.label}
                    onClick={() => pick(v.id)}
                  >
                    {v.id}
                  </Button>
                )}
              </For>
            </div>
          </div>
        )}
      </For>
      <Show when={active()}>
        {(v) => (
          <p>
            {v().label} ·{" "}
            {p.stages
              .slice(0, stage(v()) + 1)
              .map((s, i) => s.label + " " + (v().scores[i] ?? "—"))
              .join(" → ")}
          </p>
        )}
      </Show>
    </section>
  );
}
