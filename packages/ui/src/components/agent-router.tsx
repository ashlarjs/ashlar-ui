import { cn } from "../lib/utils";
import { Progress } from "./progress";
import { Button } from "./button";
import { Show, For, createSignal } from "solid-js";

export type AgentRouterProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  requests: readonly {
    id: string;
    label: string;
    channel: string;
    destination: string;
    score: number;
    reason: string;
  }[];
  teams: readonly string[];
  review: string;
  threshold: number;
  onAssign: (id: string, team: string) => void;
  /** Lists the requests under each destination. */
  showRequests?: boolean;
};
export function AgentRouter(p: AgentRouterProps) {
  const [id, pick] = createSignal<string>();
  const current = () => p.requests.find((n) => n.id === id()) ?? p.requests[0];
  const target = (n: AgentRouterProps["requests"][number]) =>
    n.score < p.threshold ? p.review : n.destination;
  const routes = () => [...new Set([...p.teams, p.review])];
  return (
    <section
      data-visualization=""
      data-slot="agent-router"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <div class="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3">
        <div class="grid content-start gap-1">
          <For each={p.requests}>
            {(n) => (
              <Button
                size="sm"
                variant="ghost"
                type="button"
                class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                aria-pressed={current()?.id === n.id ? "true" : "false"}
                onClick={() => pick(n.id)}
              >
                <span class="block text-start">
                  {n.channel} · {n.label}
                </span>
              </Button>
            )}
          </For>
        </div>
        <div class="grid content-start gap-1">
          <For each={routes()}>
            {(to) => (
              <div
                data-active={current() && target(current()) === to}
                class="rounded-lg bg-muted p-2 data-active:bg-primary data-active:text-primary-foreground"
              >
                {current() && target(current()) === to ? "→ " : ""}
                {to} · {p.requests.filter((v) => target(v) === to).length}
                <Show when={p.showRequests}>
                  <For each={p.requests.filter((v) => target(v) === to)}>
                    {(v) => <span class="block truncate">{v.label}</span>}
                  </For>
                </Show>
              </div>
            )}
          </For>
        </div>
      </div>
      <Show when={current()}>
        {(v) => (
          <div class="grid gap-2">
            <strong>
              {v().label} → {target(v())} · {Math.round(v().score * 100)}%
            </strong>
            <Progress size="sm" aria-label={v().label} value={v().score} max={1} />
            <p>{v().reason}</p>
            <div class="flex flex-wrap">
              <For each={routes()}>
                {(team) => (
                  <Button
                    size="sm"
                    variant="ghost"
                    type="button"
                    class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                    disabled={team === target(v())}
                    onClick={() => p.onAssign(v().id, team)}
                  >
                    → {team}
                  </Button>
                )}
              </For>
            </div>
          </div>
        )}
      </Show>
    </section>
  );
}
