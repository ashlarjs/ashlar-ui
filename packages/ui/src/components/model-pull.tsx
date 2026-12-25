import { cn } from "../lib/utils";
import { Button } from "./button";
import { Progress } from "./progress";
import { Show, For } from "solid-js";

export type ModelPullProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  layers: readonly {
    id: string;
    label: string;
    bytes: number;
    total: number;
    status: string;
    failed?: boolean;
  }[];
  bytesPerSecond: number;
  format: (n: number) => string;
  eta: (seconds: number) => string;
  retry: string;
  onRetry: (id: string) => void;
};
export function ModelPull(p: ModelPullProps) {
  const bytes = () => p.layers.reduce((s, v) => s + v.bytes, 0);
  const total = () => p.layers.reduce((s, v) => s + v.total, 0);
  return (
    <section
      data-visualization=""
      data-slot="model-pull"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <span class="tabular-nums">
        {p.format(bytes())} / {p.format(total())} ·{" "}
        {p.bytesPerSecond > 0
          ? p.eta(Math.max(0, Math.ceil((total() - bytes()) / p.bytesPerSecond)))
          : "—"}
      </span>
      <For each={p.layers}>
        {(layer) => (
          <div class="grid gap-1">
            <div class="flex flex-wrap justify-between gap-1">
              <strong>{layer.label}</strong>
              <span>
                {layer.status} · {p.format(layer.bytes)}
              </span>
            </div>
            <Progress
              size="sm"
              aria-label={layer.label}
              max={Math.max(1, layer.total)}
              value={layer.bytes}
            />
            <Show when={layer.failed}>
              <Button
                size="sm"
                variant="ghost"
                type="button"
                class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                onClick={() => p.onRetry(layer.id)}
              >
                {p.retry}
              </Button>
            </Show>
          </div>
        )}
      </For>
    </section>
  );
}
