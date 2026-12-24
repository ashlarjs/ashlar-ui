import { cn } from "../lib/utils";
import { Button } from "./button";
import { NativeCollapsible } from "./collapsible";
import { ChevronDownIcon } from "../icons";
import { ChoiceSelect } from "./select";
import { Textarea } from "./textarea";
import { Show, For, createSignal } from "solid-js";

export type AgentActivityLogProps = {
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
  /** Totals how often each label occurs, for runs that revisit a stage. */
  counts?: boolean;
  /** Label of the reply box and its button. Shown together with `onReply`. */
  reply?: string;
  onReply?: (id: string, text: string) => void;
};
export function AgentActivityLog(p: AgentActivityLogProps) {
  const [filter, set] = createSignal("");
  const selected = () => p.events.filter((n) => !filter() || n.owner === filter());
  const [draft, edit] = createSignal<Record<string, string>>({});
  const parent = (id?: string) => p.events.find((n) => n.id === id);
  return (
    <section
      data-visualization=""
      data-slot="agent-activity-log"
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
      </header>
      <Show when={p.counts}>
        <div class="flex flex-wrap gap-2">
          <For each={[...new Set(selected().map((n) => n.label))]}>
            {(name) => (
              <span class="rounded-lg bg-muted px-2 py-1">
                {name} × {selected().filter((n) => n.label === name).length}
              </span>
            )}
          </For>
        </div>
      </Show>
      <ol class="grid gap-2 border-s border-border ps-3" aria-live="polite">
        <For each={selected()}>
          {(n) => (
            <li class="relative data-branch:ms-4" data-branch={!!n.parent}>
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
                  <Show when={p.onReply && p.reply}>
                    {(reply) => (
                      <>
                        <Textarea
                          class="rounded-md bg-card p-2"
                          aria-label={reply()}
                          value={draft()[n.id] ?? ""}
                          onInput={(e) => edit({ ...draft(), [n.id]: e.currentTarget.value })}
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          type="button"
                          disabled={!draft()[n.id]?.trim()}
                          onClick={() => {
                            p.onReply?.(n.id, draft()[n.id]);
                            edit({ ...draft(), [n.id]: "" });
                          }}
                        >
                          {reply()}
                        </Button>
                      </>
                    )}
                  </Show>
                </div>
              </NativeCollapsible>
            </li>
          )}
        </For>
      </ol>
    </section>
  );
}
