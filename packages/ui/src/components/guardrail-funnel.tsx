import { Button } from "./button";
import { Show, For, createSignal } from "solid-js";

export type GuardrailFunnelProps = {
  title: string;
  stages: readonly { label: string; passed: number; reason: string }[];
  input: number;
};
export function GuardrailFunnel(p: GuardrailFunnelProps) {
  const [open, pick] = createSignal<number>();
  return (
    <section
      data-visualization=""
      data-slot="guardrail-funnel"
      aria-label={p.title}
      class="grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]"
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <For each={p.stages}>
        {(v, i) => (
          <div class="grid gap-1">
            <Button
              size="sm"
              variant="ghost"
              type="button"
              class="aria-pressed:bg-secondary aria-pressed:text-foreground"
              aria-expanded={i() === open() ? "true" : "false"}
              onClick={() => pick(i() === open() ? undefined : i())}
            >
              <span class="flex flex-wrap justify-between">
                <span>{v.label}</span>
                <span>
                  {v.passed} · −{(p.stages[i() - 1]?.passed ?? p.input) - v.passed}
                </span>
              </span>
            </Button>
            <div
              class="mx-auto h-4 rounded-sm bg-primary/75 motion-safe:transition-[width,height,top,left,opacity,background-color,transform]"
              style={{
                width: (p.input ? Math.min(100, Math.max(0, (v.passed / p.input) * 100)) : 0) + "%",
              }}
            />
            <Show when={i() === open()}>
              <p>{v.reason}</p>
            </Show>
          </div>
        )}
      </For>
    </section>
  );
}
