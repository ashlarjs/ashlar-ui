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

export type AgentIslandProps = {
  title: string;
  job: Job;
  /** Classes for the root element. */
  class?: string;
};
export function AgentIsland(p: AgentIslandProps) {
  return (
    <section
      data-visualization=""
      data-slot="agent-island"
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
            <NativeCollapsible
              class="mx-auto w-full rounded-2xl bg-muted px-3 py-2"
              triggerClass="h-auto min-h-8 w-full justify-between text-start text-ui-sm font-normal cursor-pointer gap-2"
              trigger={
                <>
                  <span class="min-w-0 flex-1">
                    <span class="inline-flex w-[calc(100%-1.5rem)] flex-wrap items-center justify-between gap-1 align-middle">
                      <span class="font-medium">{job.label}</span>
                      <span class="text-muted-foreground">
                        {job.owner} · {job.status}
                      </span>
                    </span>
                  </span>
                  <ChevronDownIcon class="size-3.5 shrink-0 text-muted-foreground motion-safe:transition-transform group-open/disclosure:rotate-180" />
                </>
              }
            >
              <div class="mt-2 grid gap-2 motion-safe:animate-reveal">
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
              </div>
            </NativeCollapsible>
          </>
        )}
      </Show>
    </section>
  );
}
