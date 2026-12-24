import { cn } from "../lib/utils";
import { Button } from "./button";
import { Show, For, createSignal, createMemo } from "solid-js";
type Event = {
  from: string;
  to: string;
  label: string;
  detail: string;
  reply?: boolean;
  blocked?: boolean;
  untrusted?: boolean;
};
export type AgentSequenceProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  actors: readonly string[];
  events: readonly Event[];
};
export function AgentSequence(p: AgentSequenceProps) {
  const [position, pick] = createSignal(0);
  const width = () => Math.max(1, p.actors.length);
  const x = (name: string) => (100 * (p.actors.indexOf(name) + 0.5)) / width();
  const events = createMemo(() => {
    const touched = new Set<string>();
    return p.events
      .filter((e) => p.actors.includes(e.from) && p.actors.includes(e.to))
      .map((e) => {
        const unsafe = e.untrusted || touched.has(e.from);
        if (unsafe && !e.blocked) touched.add(e.to);
        return { ...e, unsafe };
      });
  });
  const current = () => events()[position()];

  return (
    <section
      data-visualization=""
      data-slot="agent-sequence"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <div class="overflow-x-auto">
        <div style={{ "min-width": width() * 104 + "px" }}>
          <div class="flex">
            <For each={p.actors}>
              {(name) => (
                <div class="min-w-0 flex-1 truncate px-1 text-center font-medium">{name}</div>
              )}
            </For>
          </div>
          <For each={events()}>
            {(n, i) => (
              <div class="relative h-16">
                <svg class="absolute size-full" aria-hidden="true">
                  <For each={p.actors}>
                    {(name) => (
                      <line
                        x1={x(name) + "%"}
                        x2={x(name) + "%"}
                        y1="0"
                        y2="100%"
                        stroke="var(--border)"
                      />
                    )}
                  </For>
                  <line
                    x1={x(n.from) + "%"}
                    x2={x(n.to) + "%"}
                    y1="42"
                    y2="42"
                    stroke={n.unsafe ? "var(--destructive)" : "currentColor"}
                    stroke-width={position() === i() ? 2 : 1}
                    stroke-dasharray={n.reply ? "4 4" : undefined}
                  />
                  <text x={x(n.to) + "%"} y="46" text-anchor="middle" fill="currentColor">
                    {n.blocked ? "×" : x(n.from) > x(n.to) ? "◀" : "▶"}
                  </text>
                </svg>
                <div
                  class="absolute top-1 max-w-full -translate-x-1/2"
                  style={{ left: (x(n.from) + x(n.to)) / 2 + "%" }}
                >
                  <Button
                    size="sm"
                    variant="ghost"
                    type="button"
                    class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                    aria-label={n.from + " → " + n.to + " · " + n.label}
                    aria-pressed={position() === i() ? "true" : "false"}
                    onClick={() => pick(i())}
                  >
                    <span class="block max-w-36 truncate">
                      {n.unsafe ? "! " : ""}
                      {n.label}
                    </span>
                  </Button>
                </div>
              </div>
            )}
          </For>
        </div>
      </div>
      <Show when={current()}>
        {(e) => (
          <p role="status">
            {e().from} → {e().to} · {e().detail}
          </p>
        )}
      </Show>
    </section>
  );
}
