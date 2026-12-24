import { cn } from "../lib/utils";
import { Button } from "./button";
import { For, createSignal } from "solid-js";

export type ToolActivityProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  tools: readonly { name: string; days: readonly { date: string; calls: number }[] }[];
};
export function ToolActivity(p: ToolActivityProps) {
  const [active, pick] = createSignal("");
  return (
    <section
      data-visualization=""
      data-slot="tool-activity"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <For each={p.tools}>
        {(tool, i) => {
          const max = () => Math.max(1, ...tool.days.map((v) => v.calls));
          return (
            <div>
              <div class="mb-2">{tool.name}</div>
              <div class="flex flex-wrap gap-1">
                <For each={tool.days}>
                  {(v) => (
                    <Button
                      size="sm"
                      variant="ghost"
                      type="button"
                      class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                      style={{
                        "min-height": "24px",
                        width: "24px",
                        padding: "0",
                        background:
                          "color-mix(in oklab,var(--chart-" +
                          (1 + (i() % 5)) +
                          ") " +
                          Math.round(5 + (95 * v.calls) / max()) +
                          "%,var(--muted))",
                      }}
                      aria-label={tool.name + " " + v.date + " · " + v.calls}
                      onFocus={() => pick(tool.name + " · " + v.date + " · " + v.calls)}
                      onPointerEnter={() => pick(tool.name + " · " + v.date + " · " + v.calls)}
                      onClick={() => pick(tool.name + " · " + v.date + " · " + v.calls)}
                    />
                  )}
                </For>
              </div>
            </div>
          );
        }}
      </For>
      <p role="status">{active()}</p>
    </section>
  );
}
