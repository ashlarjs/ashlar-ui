import { cn } from "../lib/utils";
import { Button } from "./button";
import { Show, For, createSignal, createMemo } from "solid-js";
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

export type ReviewCenterProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  jobs: readonly Job[];
  previous: string;
  next: string;
  /** Label shown before each job's priority. */
  priority?: string;
  /** Text to check per job id, with the flagged parts highlighted. */
  excerpts?: Record<string, { text: string; flagged: boolean }[]>;
};
export function ReviewCenter(p: ReviewCenterProps) {
  const ordered = createMemo(() =>
    [...p.jobs].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0)),
  );
  const [position, set] = createSignal(0);
  const index = () => Math.max(0, Math.min(position(), ordered().length - 1));
  return (
    <section
      data-visualization=""
      data-slot="review-center"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <div class="flex items-center justify-between">
        <Button
          size="sm"
          variant="ghost"
          type="button"
          class="aria-pressed:bg-secondary aria-pressed:text-foreground"
          aria-label={p.previous}
          disabled={index() <= 0}
          onClick={() => set(index() - 1)}
        >
          ←
        </Button>
        <span role="status">
          {ordered().length ? index() + 1 : 0} / {ordered().length}
        </span>
        <Button
          size="sm"
          variant="ghost"
          type="button"
          class="aria-pressed:bg-secondary aria-pressed:text-foreground"
          aria-label={p.next}
          disabled={index() >= ordered().length - 1}
          onClick={() => set(index() + 1)}
        >
          →
        </Button>
      </div>
      <Show keyed when={ordered()[index()]}>
        {(job) => (
          <article class="grid gap-2 rounded-lg bg-muted/60 p-3 motion-safe:animate-reveal">
            <span class="flex flex-wrap items-center justify-between gap-1">
              <span class="font-medium">{job.label}</span>
              <span class="text-muted-foreground">
                {job.owner} · {job.status}
              </span>
            </span>
            <Show when={p.priority && job.priority != null}>
              <p>
                {p.priority} · {job.priority}
              </p>
            </Show>
            <Show when={p.excerpts?.[job.id]?.length}>
              <p>
                <For each={p.excerpts?.[job.id]}>
                  {(x) => (
                    <Show when={x.flagged} fallback={x.text}>
                      <mark class="rounded-sm bg-warning-subtle text-foreground">{x.text}</mark>
                    </Show>
                  )}
                </For>
              </p>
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
          </article>
        )}
      </Show>
    </section>
  );
}
