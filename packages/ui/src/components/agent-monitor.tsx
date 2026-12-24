import { cn } from "../lib/utils";
import { Button } from "./button";
import { Progress } from "./progress";
import { Show, For } from "solid-js";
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

export type AgentMonitorProps = {
  title: string;
  job: Job;
  elapsed: string;
  cost: string;
  /** Classes for the root element. */
  class?: string;
};
export function AgentMonitor(p: AgentMonitorProps) {
  return (
    <section
      data-visualization=""
      data-slot="agent-monitor"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <Show keyed when={p.job}>
        {(job) => (
          <>
            <span class="flex flex-wrap items-center justify-between gap-1">
              <span class="font-medium">{job.label}</span>
              <span class="text-muted-foreground">
                {job.owner} · {job.status}
              </span>
            </span>
            <div class="flex justify-between tabular-nums">
              <span>{p.elapsed}</span>
              <strong>{p.cost}</strong>
            </div>
            <Show when={job.progress != null}>
              <Progress
                class="mt-1.5"
                size="sm"
                aria-label={job.label}

                max={100}
                value={job.progress}
              />
            </Show>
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
