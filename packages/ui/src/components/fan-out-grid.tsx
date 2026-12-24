import { cn } from "../lib/utils";
import { Button } from "./button";
import { Show, For, createSignal } from "solid-js";
type Action = { label: string; disabled?: boolean; run: () => void };
type Job = {
  id: string;
  label: string;
  status: string;
  detail?: string;
  owner?: string;
  progress?: number;
  priority?: number;
  steps?: readonly string[];
  actions?: readonly Action[];
};

export type FanOutGridProps = {
  title: string;
  jobs: readonly Job[];
  /** Classes for the root element. */
  class?: string;
};
export function FanOutGrid(p: FanOutGridProps) {
  const [id, pick] = createSignal("");
  const states = () => [...new Set(p.jobs.map((j) => j.status))];
  return (
    <section
      data-visualization=""
      data-slot="fan-out-grid"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <div class="grid gap-1 [grid-template-columns:repeat(auto-fill,minmax(2rem,1fr))]">
        <For each={p.jobs}>
          {(job, i) => (
            <Button
              size="sm"
              variant="ghost"
              type="button"
              class="aria-pressed:bg-secondary aria-pressed:text-foreground"
              aria-label={job.label + " · " + job.status}
              aria-pressed={id() === job.id ? "true" : "false"}
              style={{
                background:
                  id() === job.id
                    ? undefined
                    : "color-mix(in oklab,var(--chart-" +
                      (1 + (states().indexOf(job.status) % 5)) +
                      ") 30%,var(--card))",
              }}
              onClick={() => pick(job.id)}
            >
              {i() + 1}
            </Button>
          )}
        </For>
      </div>
      <Show keyed when={p.jobs.find((j) => j.id === id())}>
        {(job) => (
          <>
            <span class="flex flex-wrap items-center justify-between gap-1">
              <span class="font-medium">{job.label}</span>
              <span class="text-muted-foreground">
                {job.owner} · {job.status}
              </span>
            </span>
            <p class="text-muted-foreground">{job.detail}</p>
            <ol class="grid gap-1 ps-4">
              <For each={job.steps}>{(step) => <li class="list-disc">{step}</li>}</For>
            </ol>
            <div class="flex flex-wrap items-center gap-1">
              <For each={job.actions}>
                {(a) => (
                  <Button
                    size="sm"
                    variant="ghost"
                    type="button"
                    class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                    disabled={a.disabled}
                    onClick={() => a.run()}
                  >
                    {a.label}
                  </Button>
                )}
              </For>
            </div>
          </>
        )}
      </Show>
    </section>
  );
}
