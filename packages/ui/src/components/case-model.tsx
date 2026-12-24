import { cn } from "../lib/utils";
import { Button } from "./button";
import { Show, For } from "solid-js";

export type CaseModelProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  tasks: readonly {
    id: string;
    label: string;
    requires: string[];
    done: boolean;
    optional?: boolean;
    planned?: boolean;
    milestone?: boolean;
  }[];
  plan: string;
  complete: string;
  onAction: (id: string, action: "plan" | "complete") => void;
};
export function CaseModel(p: CaseModelProps) {
  const complete = () => new Set(p.tasks.filter((t) => t.done).map((t) => t.id));
  const missing = (n: CaseModelProps["tasks"][number]) =>
    n.requires.filter((id) => !complete().has(id));
  return (
    <section
      data-visualization=""
      data-slot="case-model"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <For each={p.tasks}>
        {(t) => (
          <div class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/60 p-2">
            <div>
              <strong>
                {t.milestone ? "◆ " : ""}
                {t.label}
              </strong>
              <For each={missing(t)}>
                {(key) => (
                  <span class="block text-muted-foreground">
                    ↳ {p.tasks.find((v) => v.id === key)?.label ?? key}
                  </span>
                )}
              </For>
            </div>
            <Show when={!t.done} fallback="✓">
              <Show
                when={t.optional && !t.planned}
                fallback={
                  <Button
                    size="sm"
                    variant="ghost"
                    type="button"
                    class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                    disabled={!!missing(t).length}
                    onClick={() => p.onAction(t.id, "complete")}
                  >
                    {p.complete}
                  </Button>
                }
              >
                <Button
                  size="sm"
                  variant="ghost"
                  type="button"
                  class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                  onClick={() => p.onAction(t.id, "plan")}
                >
                  {p.plan}
                </Button>
              </Show>
            </Show>
          </div>
        )}
      </For>
    </section>
  );
}
