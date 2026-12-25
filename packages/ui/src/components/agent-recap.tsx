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

export type AgentRecapProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  jobs: readonly Job[];
  period: string;
  /** Activity per interval. Without it, only the jobs are listed. */
  events?: readonly { label: string; ids: string[] }[];
};
export function AgentRecap(p: AgentRecapProps) {
  const [chosen, set] = createSignal<number>();
  const rows = () => p.jobs.filter((n) => p.events?.[chosen() ?? -1]?.ids.includes(n.id) ?? true);
  return (
    <section
      data-visualization=""
      data-slot="agent-recap"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <span class="text-muted-foreground">{p.period}</span>
      <Show when={p.events?.length}>
        <div class="flex h-20 items-end gap-1">
          <For each={p.events}>
            {(v, i) => (
              <Button
                size="sm"
                variant="ghost"
                type="button"
                class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                aria-label={v.label}
                aria-pressed={chosen() === i() ? "true" : "false"}
                style={{
                  flex: "1",
                  padding: "0",
                  height:
                    (v.ids.length * 100) /
                      Math.max(1, ...(p.events ?? []).map((a) => a.ids.length)) +
                    "%",
                  background: "var(--chart-" + (1 + (i() % 5)) + ")",
                }}
                onClick={() => set(chosen() === i() ? undefined : i())}
              >
                {v.ids.length}
              </Button>
            )}
          </For>
        </div>
        <span>{p.events?.[chosen() ?? -1]?.label}</span>
      </Show>
      <For each={[...new Set(rows().map((n) => n.status))]}>
        {(status) => (
          <NativeCollapsible
            triggerClass="h-auto min-h-8 w-full justify-between text-start text-ui-sm font-normal cursor-pointer py-1 font-medium gap-2"
            trigger={
              <>
                <span class="min-w-0 flex-1">
                  {status} · {rows().filter((n) => n.status === status).length}
                </span>
                <ChevronDownIcon class="size-3.5 shrink-0 text-muted-foreground motion-safe:transition-transform group-open/disclosure:rotate-180" />
              </>
            }
          >
            <For each={rows().filter((n) => n.status === status)}>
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
          </NativeCollapsible>
        )}
      </For>
    </section>
  );
}
