import { cn } from "../lib/utils";
import { Button } from "./button";
import { ChoiceSelect } from "./select";
import { Show, For, createSignal, createMemo } from "solid-js";
type Tile = { id: string; label: string; value: number; detail?: string; owner?: string };
type Box = { item: Tile; x: number; y: number; w: number; h: number };
export type ContextMapProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  items: readonly Tile[];
  format: (n: number) => string;
};
export function ContextMap(p: ContextMapProps) {
  const [selected, pick] = createSignal<string>();
  const active = () => p.items.find((n) => n.id === selected());
  function split(list: Tile[], x: number, y: number, w: number, h: number): Box[] {
    if (!list.length) return [];
    if (list.length === 1) return [{ item: list[0], x, y, w, h }];
    const sum = list.reduce((n, v) => n + v.value, 0);
    let i = 1,
      a = list[0].value;
    while (i < list.length - 1 && a < sum / 2) a += list[i++].value;
    const f = a / sum;
    return w >= h
      ? [
          ...split(list.slice(0, i), x, y, w * f, h),
          ...split(list.slice(i), x + w * f, y, w * (1 - f), h),
        ]
      : [
          ...split(list.slice(0, i), x, y, w, h * f),
          ...split(list.slice(i), x, y + h * f, w, h * (1 - f)),
        ];
  }
  const boxes = createMemo(() =>
    split(
      p.items
        .filter((n) => n.value > 0 && Number.isFinite(n.value))
        .sort((a, b) => b.value - a.value),
      0,
      0,
      100,
      100,
    ),
  );

  return (
    <section
      data-visualization=""
      data-slot="context-map"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <div class="relative h-52">
        <For each={boxes()}>
          {(b, i) => (
            <div
              class="absolute overflow-hidden rounded-lg border-2 border-card bg-muted motion-safe:transition-[width,height,top,left,opacity,background-color,transform]"
              style={{
                left: b.x + "%",
                top: b.y + "%",
                width: b.w + "%",
                height: b.h + "%",
                background:
                  "color-mix(in oklab,var(--chart-" + ((i() % 5) + 1) + ") 18%,var(--card))",
              }}
            >
              <Button
                size="sm"
                variant="ghost"
                type="button"
                class="grid min-w-0 content-center justify-normal gap-0 px-1 text-start aria-pressed:bg-secondary"
                style={{ width: "100%", height: "100%" }}
                onClick={() => pick(b.item.id)}
                title={b.item.label}
              >
                <span class="block truncate">{b.item.label}</span>
                {p.format(b.item.value)}
                <span class="block truncate">{b.item.owner}</span>
              </Button>
            </div>
          )}
        </For>
      </div>
      <ChoiceSelect
        label={p.title}
        value={selected() ?? ""}
        options={[
          { value: "", label: p.title },
          ...p.items.map((n) => ({ value: n.id, label: n.label })),
        ]}
        onChange={(v) => pick(v)}
      />
      <Show when={active()}>
        {(n) => (
          <p>
            {n().label} · {p.format(n().value)} {n().owner} {n().detail}
          </p>
        )}
      </Show>
    </section>
  );
}
