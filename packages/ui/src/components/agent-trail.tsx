import { cn } from "../lib/utils";
import { Button } from "./button";
import { Progress } from "./progress";
import { NativeCollapsible } from "./collapsible";
import { ChevronDownIcon } from "../icons";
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

export type AgentTrailProps = {
  title: string;
  jobs: readonly Job[];
  steps: string;
  /** Classes for the root element. */
  class?: string;
};
export function AgentTrail(p: AgentTrailProps) {
  return (
    <section
      data-visualization=""
      data-slot="agent-trail"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <ol aria-live="polite" class="grid gap-2 border-s border-border ps-4">
        <For each={p.jobs}>
          {(job) => (
            <li class="relative">
              <span class="absolute -start-5 top-3 size-2 rounded-full bg-primary" />
              <div>
                <span class="inline-flex w-[calc(100%-1.5rem)] flex-wrap items-center justify-between gap-1 align-middle">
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
                <Show when={job.steps?.length}>
                  <NativeCollapsible
                    triggerClass="h-auto min-h-8 w-full justify-between text-start text-ui-sm font-normal cursor-pointer gap-2"
                    trigger={
                      <>
                        <span class="min-w-0 flex-1">
                          {p.steps} · {job.steps?.length}
                        </span>
                        <ChevronDownIcon class="size-3.5 shrink-0 text-muted-foreground motion-safe:transition-transform group-open/disclosure:rotate-180" />
                      </>
                    }
                  >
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
                  </NativeCollapsible>
                </Show>
              </div>
            </li>
          )}
        </For>
      </ol>
    </section>
  );
}
