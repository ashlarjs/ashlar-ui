import { Progress } from "./progress";
import { Checkbox } from "./checkbox";
import { NativeCollapsible } from "./collapsible";
import { ChevronDownIcon } from "../icons";
import { For } from "solid-js";

export type SetupGuideProps = {
  title: string;
  tasks: readonly { id: string; group: string; label: string; done: boolean; disabled?: boolean }[];
  onToggle: (id: string, done: boolean) => void;
};
export function SetupGuide(p: SetupGuideProps) {
  const groups = () => [...new Set(p.tasks.map((v) => v.group))];
  const count = () => p.tasks.filter((n) => n.done).length;
  return (
    <section
      data-visualization=""
      data-slot="setup-guide"
      aria-label={p.title}
      class="grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]"
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <div class="flex items-center gap-2">
        <Progress
          size="sm"
          class="min-w-0 flex-1"
          aria-label={p.title}
          max={Math.max(1, p.tasks.length)}
          value={count()}
        />
        <span aria-live="polite">
          {count()} / {p.tasks.length}
        </span>
      </div>
      <For each={groups()}>
        {(name) => (
          <NativeCollapsible
            open
            class="rounded-lg bg-muted/50 p-2"
            triggerClass="h-auto min-h-8 w-full justify-between text-start text-ui-sm font-normal cursor-pointer font-medium gap-2"
            trigger={
              <>
                <span class="min-w-0 flex-1">{name}</span>
                <ChevronDownIcon class="size-3.5 shrink-0 text-muted-foreground motion-safe:transition-transform group-open/disclosure:rotate-180" />
              </>
            }
          >
            <For each={p.tasks.filter((t) => t.group === name)}>
              {(t) => (
                <Checkbox
                  class="min-h-9"
                  checked={t.done}
                  disabled={t.disabled}
                  onChange={(checked) => p.onToggle(t.id, checked)}
                  label={
                    <span class={t.done ? "text-muted-foreground line-through" : ""}>
                      {t.label}
                    </span>
                  }
                />
              )}
            </For>
          </NativeCollapsible>
        )}
      </For>
    </section>
  );
}
