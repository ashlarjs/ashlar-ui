import { cn } from "../lib/utils";
import { Progress } from "./progress";
import { Button } from "./button";
import { NativeCollapsible } from "./collapsible";
import { ChevronDownIcon } from "../icons";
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

export type AgentFleetProps = {
  title: string;
  jobs: readonly Job[];
  /** Classes for the root element. */
  class?: string;
};
export function AgentFleet(p: AgentFleetProps) {
  const [id, pick] = createSignal<string>();
  const owners = () => [...new Set(p.jobs.map((n) => n.owner))];
  const active = () => (owners().includes(id()) ? id() : owners()[0]);
  return (
    <section
      data-visualization=""
      data-slot="agent-fleet"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <div class="flex flex-wrap gap-1">
        <For each={owners()}>
          {(owner) => (
            <Button
              size="sm"
              variant="ghost"
              type="button"
              class="aria-pressed:bg-secondary aria-pressed:text-foreground"
              aria-pressed={active() === owner ? "true" : "false"}
              onClick={() => pick(owner)}
            >
              {owner} · {p.jobs.filter((j) => j.owner === owner).length}
            </Button>
          )}
        </For>
      </div>
      <div class="grid gap-2 border-s-2 border-border ps-3">
        <For each={p.jobs.filter((j) => j.owner === active())}>
          {(job) => (
            <NativeCollapsible
              class="rounded-lg bg-muted/50 p-2"
              triggerClass="h-auto min-h-8 w-full justify-between text-start text-ui-sm font-normal cursor-pointer p-1 focus-key:underline gap-2"
              trigger={
                <>
                  <span class="min-w-0 flex-1">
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
                  </span>
                  <ChevronDownIcon class="size-3.5 shrink-0 text-muted-foreground motion-safe:transition-transform group-open/disclosure:rotate-180" />
                </>
              }
            >
              <div class="mt-2 grid gap-2">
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
          )}
        </For>
      </div>
    </section>
  );
}
