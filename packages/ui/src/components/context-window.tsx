import { cn } from "../lib/utils";
import { Button } from "./button";
import { Show, For, createSignal, createMemo } from "solid-js";
type Part = { id: string; label: string; value: number; detail?: string };
export type ContextWindowProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  items: readonly (Part & { removable?: boolean })[];
  limit: number;
  compact: string;
  onCompact: () => void;
  /** Accessible name of the remove button, before the item's label. */
  remove?: string;
  /** Without it, no item can be removed. */
  onRemove?: (id: string) => void;
  /** Expected size after a summary, shown next to the current size. */
  summarySize?: number;
  format: (n: number) => string;
};
export function ContextWindow(p: ContextWindowProps) {
  const parts = () => p.items;
  const [key, pick] = createSignal<string>();
  const values = createMemo(() => parts().filter((n) => Number.isFinite(n.value) && n.value >= 0));
  const sum = () => values().reduce((n, v) => n + v.value, 0);
  const percent = (n: number) => (sum() ? (100 * n) / sum() : 0);
  const color = (i: number) => "var(--chart-" + (1 + (i % 5)) + ")";
  const current = () => values().find((v) => v.id === key());

  return (
    <section
      data-visualization=""
      data-slot="context-window"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <div class="flex flex-wrap items-center justify-between gap-1">
        <span class={sum() > p.limit ? "tabular-nums text-destructive-text" : "tabular-nums"}>
          {p.format(sum())} / {p.format(p.limit)}
        </span>
        <Button
          size="sm"
          variant="ghost"
          type="button"
          class="aria-pressed:bg-secondary aria-pressed:text-foreground"
          disabled={!sum()}
          onClick={() => p.onCompact()}
        >
          {p.compact}
        </Button>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <strong class="text-heading tabular-nums">{p.format(sum())}</strong>
        <Show when={current()}>
          {(v) => (
            <span>
              {v().label} · {percent(v().value).toFixed(1)}%
            </span>
          )}
        </Show>
      </div>
      <div class="flex h-5 overflow-hidden rounded-md bg-muted" aria-hidden="true">
        <For each={values()}>
          {(v, i) => (
            <span
              class="motion-safe:transition-[width,height,top,left,opacity,background-color,transform]"
              onPointerEnter={() => pick(v.id)}
              style={{
                width: percent(v.value) + "%",
                background: color(i()),
                opacity: current() && current() !== v ? 0.45 : 1,
              }}
            />
          )}
        </For>
      </div>
      <div class="grid gap-1">
        <For each={values()}>
          {(v, i) => (
            <div class="flex items-center gap-1">
              <span class="size-2 shrink-0 rounded-full" style={{ background: color(i()) }} />
              <Button
                size="sm"
                variant="ghost"
                type="button"
                class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                aria-pressed={key() === v.id ? "true" : "false"}
                onClick={() => pick(key() === v.id ? undefined : v.id)}
              >
                <span>{v.label}</span>
              </Button>
              <span class="ms-auto tabular-nums">{p.format(v.value)}</span>
              <Show when={v.removable && p.onRemove}>
                <Button
                  size="sm"
                  variant="ghost"
                  type="button"
                  class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                  aria-label={[p.remove, v.label].filter(Boolean).join(" ")}
                  onClick={() => p.onRemove?.(v.id)}
                >
                  ×
                </Button>
              </Show>
            </div>
          )}
        </For>
      </div>
      <Show when={p.summarySize != null}>
        <span class="tabular-nums">
          {p.format(sum())} → {p.format(p.summarySize!)}
        </span>
      </Show>
      <div aria-hidden="true" class="grid grid-cols-10 gap-1">
        <For each={Array.from({ length: 50 }, (_, i) => i)}>
          {(i) => {
            const part = () =>
              values().findIndex(
                (_, j) =>
                  values()
                    .slice(0, j + 1)
                    .reduce((a, v) => a + v.value, 0) >
                  (p.limit * i) / 50,
              );
            return (
              <span
                class="h-2 rounded-sm bg-muted"
                style={{ background: p.limit > 0 && part() >= 0 ? color(part()) : undefined }}
              />
            );
          }}
        </For>
      </div>
    </section>
  );
}
