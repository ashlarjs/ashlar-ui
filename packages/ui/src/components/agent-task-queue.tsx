import { cn } from "../lib/utils";
import { Progress } from "./progress";
import { Button } from "./button";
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

export type AgentTaskQueueProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  jobs: readonly Job[];
  move: string;
  onMove: (from: number, to: number) => void;
};
export function AgentTaskQueue(p: AgentTaskQueueProps) {
  return (
    <section
      data-visualization=""
      data-slot="agent-task-queue"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <For each={p.jobs}>
        {(job, i) => (
          <div class="grid gap-1 rounded-lg bg-muted/50 p-2">
            <div class="flex items-center gap-2">
              <span class="flex-1">
                <span class="flex flex-wrap items-center justify-between gap-1">
                  <span class="font-medium">{job.label}</span>
                  <span class="text-muted-foreground">
                    {job.owner} · {job.status}
                  </span>
                </span>
              </span>
              <Show when={i() > 1}>
                <Button
                  size="sm"
                  variant="ghost"
                  type="button"
                  class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                  aria-label={p.move + " " + job.label}
                  onClick={() => p.onMove(i(), i() - 1)}
                >
                  ↑
                </Button>
              </Show>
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
            <Show when={i() === 0}>
              <>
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
            </Show>
          </div>
        )}
      </For>
    </section>
  );
}
