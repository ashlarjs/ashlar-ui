import { cn } from "../lib/utils";
import { Button } from "./button";
import { Show, For, createSignal } from "solid-js";

export type ConflictRadarProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  files: readonly { id: string; name: string; edits: Record<string, string> }[];
  agents: readonly string[];
  merge: string;
  onMerge: (choices: Record<string, string>) => void;
};
export function ConflictRadar(p: ConflictRadarProps) {
  const [choices, pick] = createSignal<Record<string, string>>({});
  const ready = () =>
    p.files.length > 0 &&
    p.files.every(
      (f) => p.agents.includes(choices()[f.id]) && Object.hasOwn(f.edits, choices()[f.id]),
    );
  return (
    <section
      data-visualization=""
      data-slot="conflict-radar"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <div class="overflow-x-auto">
        <table class="w-full text-start">
          <thead>
            <tr>
              <th />
              <For each={p.agents}>{(agent) => <th>{agent}</th>}</For>
            </tr>
          </thead>
          <tbody>
            <For each={p.files}>
              {(file) => (
                <tr>
                  <th scope="row" class="min-w-20 text-start">
                    {file.name}
                  </th>
                  <For each={p.agents}>
                    {(agent) => (
                      <td class="min-w-32 p-1">
                        <Show when={Object.hasOwn(file.edits, agent)} fallback="—">
                          <Button
                            size="sm"
                            variant="ghost"
                            type="button"
                            class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                            aria-pressed={choices()[file.id] === agent ? "true" : "false"}
                            onClick={() => pick({ ...choices(), [file.id]: agent })}
                          >
                            {file.edits[agent]}
                          </Button>
                        </Show>
                      </td>
                    )}
                  </For>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>
      <Button
        size="sm"
        variant="ghost"
        type="button"
        class="aria-pressed:bg-secondary aria-pressed:text-foreground"
        disabled={!ready()}
        onClick={() => p.onMerge(Object.fromEntries(p.files.map((f) => [f.id, choices()[f.id]])))}
      >
        {p.merge} · {p.files.filter((f) => choices()[f.id]).length} / {p.files.length}
      </Button>
    </section>
  );
}
