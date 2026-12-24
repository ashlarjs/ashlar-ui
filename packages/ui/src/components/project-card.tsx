import { cn } from "../lib/utils";
import { ChoiceSelect } from "./select";
import { For, createSignal } from "solid-js";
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

export type ProjectCardProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  jobs: readonly Job[];
  all: string;
  done: string;
  statuses: readonly string[];
  onStatus: (id: string, status: string) => void;
};
export function ProjectCard(p: ProjectCardProps) {
  const [owner, set] = createSignal("");
  const visible = () => p.jobs.filter((j) => !owner() || j.owner === owner());
  return (
    <section
      data-visualization=""
      data-slot="project-card"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <div class="flex items-center gap-3">
        <svg class="size-14 -rotate-90" viewBox="0 0 40 40" aria-hidden="true">
          <For each={visible()}>
            {(n, i) => (
              <circle
                cx="20"
                cy="20"
                r="16"
                fill="none"
                pathLength="100"
                stroke={n.status === p.done ? "var(--success)" : "var(--border)"}
                stroke-width="5"
                stroke-dasharray={Math.max(0.1, 100 / visible().length - 1) + " 100"}
                stroke-dashoffset={(-100 * i()) / visible().length}
              />
            )}
          </For>
        </svg>
        <strong>
          {visible().filter((n) => n.status === p.done).length} / {visible().length}
        </strong>
        <ChoiceSelect
          class="w-32 max-w-full"
          label={p.all}
          value={owner()}
          onChange={(v) => set(v)}
          options={[
            { value: "", label: p.all },
            ...Array.from(
              new Set(p.jobs.map((n) => n.owner).filter((v): v is string => !!v)),
              (value) => ({ value, label: value }),
            ),
          ]}
        />
      </div>
      <For each={visible()}>
        {(job) => (
          <div class="flex flex-wrap items-center justify-between">
            {job.label}
            <ChoiceSelect
              class="w-32 max-w-full"
              label={job.label}
              value={job.status}
              options={p.statuses.map((value) => ({ value, label: value }))}
              onChange={(v) => p.onStatus(job.id, v)}
            />
          </div>
        )}
      </For>
    </section>
  );
}
