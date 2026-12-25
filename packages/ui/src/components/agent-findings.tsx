import { cn } from "../lib/utils";
import { Progress } from "./progress";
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

export type AgentFindingsProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  jobs: readonly Job[];
  findings: readonly { job: string; text: string }[];
};
export function AgentFindings(p: AgentFindingsProps) {
  const [id, pick] = createSignal<string>();
  return (
    <section
      data-visualization=""
      data-slot="agent-findings"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <For each={p.jobs}>
        {(job) => (
          <div class="grid gap-1">
            <Button
              size="sm"
              variant="ghost"
              type="button"
              class="aria-pressed:bg-secondary aria-pressed:text-foreground"
              aria-pressed={id() === job.id ? "true" : "false"}
              onClick={() => pick(id() === job.id ? undefined : job.id)}
            >
              <span class="flex w-full flex-wrap items-center justify-between gap-1">
                <span class="font-medium">{job.label}</span>
                <span class="text-muted-foreground">
                  {job.owner} · {job.status}
                </span>
              </span>
            </Button>
            <Show when={job.progress != null}>
              <Progress
                class="mt-1.5"
                size="sm"
                aria-label={job.label}

                max={100}
                value={job.progress}
              />
            </Show>
          </div>
        )}
      </For>
      <ol aria-live="polite" class="grid gap-2">
        <For each={p.findings.filter((x) => !id() || id() === x.job)}>
          {(v) => (
            <li class="rounded-lg bg-muted px-3 py-2 motion-safe:animate-reveal">
              {p.jobs.find((n) => n.id === v.job)?.owner} · {v.text}
            </li>
          )}
        </For>
      </ol>
    </section>
  );
}
