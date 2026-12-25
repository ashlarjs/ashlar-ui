import { cn } from "../lib/utils";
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

export type ParallelAttemptsProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  jobs: readonly Job[];
  winner?: string;
  winnerLabel: string;
};
export function ParallelAttempts(p: ParallelAttemptsProps) {
  return (
    <section
      data-visualization=""
      data-slot="parallel-attempts"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <For each={[...p.jobs].sort((a, b) => (b.progress ?? 0) - (a.progress ?? 0))}>
        {(job) => (
          <div>
            <span class="flex flex-wrap items-center justify-between gap-1">
              <span class="font-medium">{job.label}</span>
              <span class="text-muted-foreground">
                {job.owner} · {job.status}
              </span>
            </span>
            <Show when={job.progress != null}>
              <Progress
                class="mt-1.5"
                size="sm"
                aria-label={job.label}

                max={100}
                value={job.progress}
              />
            </Show>
            <Show when={job.id === p.winner}>
              <strong class="text-foreground">✓ {p.winnerLabel}</strong>
              <p>{job.detail}</p>
            </Show>
          </div>
        )}
      </For>
    </section>
  );
}
