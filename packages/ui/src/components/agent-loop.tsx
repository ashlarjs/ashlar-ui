import { cn } from "../lib/utils";
import { NativeCollapsible } from "./collapsible";
import { ChevronDownIcon } from "../icons";
import { ChoiceSelect } from "./select";
import { Show, For, createSignal } from "solid-js";

export type AgentLoopProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  events: readonly {
    id: string;
    label: string;
    owner: string;
    time: string;
    body: string;
    parent?: string;
    recipient?: string;
    tag?: string;
  }[];
  all: string;
};
export function AgentLoop(p: AgentLoopProps) {
  const [filter, set] = createSignal("");
  const selected = () => p.events.filter((n) => !filter() || n.owner === filter());
  const parent = (id?: string) => p.events.find((n) => n.id === id);
  return (
    <section
      data-visualization=""
      data-slot="agent-loop"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <header class="grid grid-cols-[1fr_minmax(6rem,40%)] items-center gap-2">
        <strong class="text-ui font-medium">{p.title}</strong>
        <ChoiceSelect
          class="w-full"
          label={p.all}
          value={filter()}
          onChange={(v) => set(v)}
          options={[
            { value: "", label: p.all },
            ...Array.from(new Set(p.events.map((n) => n.owner)), (value) => ({
              value,
              label: value,
            })),
          ]}
        />
        <div class="flex flex-wrap gap-2">
          <For each={[...new Set(selected().map((n) => n.label))]}>
            {(name) => (
              <span class="rounded-lg bg-muted px-2 py-1">
                {name} × {selected().filter((n) => n.label === name).length}
              </span>
            )}
          </For>
        </div>
      </header>
      <ol class="grid gap-2 border-s border-border ps-3" aria-live="polite">
        <For each={selected()}>
          {(n) => (
            <li class="relative data-[branch=true]:ms-4" data-branch={!!n.parent}>
              <span class="absolute -start-4 top-3 size-2 rounded-full bg-primary" />
              <NativeCollapsible
                triggerClass="h-auto min-h-8 w-full justify-between text-start text-ui-sm font-normal cursor-pointer rounded-lg px-2 py-1 hover:bg-muted gap-2"
                trigger={
                  <>
                    <span class="min-w-0 flex-1">
                      <strong>{n.label}</strong> {n.tag} · {n.time}
                      <span class="block text-muted-foreground">
                        {n.owner} {n.recipient ? "→ " + n.recipient : ""}
                      </span>
                    </span>
                    <ChevronDownIcon class="size-3.5 shrink-0 text-muted-foreground motion-safe:transition-transform group-open/disclosure:rotate-180" />
                  </>
                }
              >
                <div class="grid gap-1 rounded-lg bg-muted p-2">
                  <Show when={parent(n.parent)}>{(a) => <span>↳ {a().label}</span>}</Show>
                  <p class="whitespace-pre-wrap">{n.body}</p>
                </div>
              </NativeCollapsible>
            </li>
          )}
        </For>
      </ol>
    </section>
  );
}
