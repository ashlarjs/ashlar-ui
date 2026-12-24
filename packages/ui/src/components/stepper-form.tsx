import { cn } from "../lib/utils";
import { Button } from "./button";
import { Show, For, createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
export type StepperFormProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  steps: readonly {
    id: string;
    label: string;
    content: () => JSX.Element;
    validate?: () => string | undefined;
  }[];
  back: string;
  next: string;
  finish: string;
  busy?: boolean;
  onFinish: () => void;
};
export function StepperForm(p: StepperFormProps) {
  const [index, go] = createSignal(0),
    [error, report] = createSignal("");
  const position = () => Math.min(index(), p.steps.length - 1);
  const current = () => p.steps[position()];
  const move = (i: number) => {
    report("");
    go(i);
  };
  function next() {
    if (p.busy || !current()) return;
    const final = position() === p.steps.length - 1;
    for (let i = final ? 0 : position(); i <= position(); i++) {
      const issue = p.steps[i].validate?.();
      if (issue) {
        go(i);
        report(issue);
        return;
      }
    }
    if (final) p.onFinish();
    else move(position() + 1);
  }
  return (
    <section
      data-visualization=""
      data-slot="stepper-form"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <Show when={current()}>
        <ol class="flex flex-wrap gap-1">
          <For each={p.steps}>
            {(step, i) => (
              <li>
                <Button
                  size="sm"
                  variant="ghost"
                  type="button"
                  class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                  disabled={p.busy || i() > position()}
                  aria-current={i() === position() ? "step" : undefined}
                  onClick={() => move(i())}
                >
                  {i() < position() ? "✓" : i() + 1} · {step.label}
                </Button>
              </li>
            )}
          </For>
        </ol>
        <div class="h-1 overflow-hidden rounded-full bg-muted">
          <div
            class="h-full rounded-full bg-primary motion-safe:transition-[width]"
            style={{ width: (100 * (position() + 1)) / p.steps.length + "%" }}
          />
        </div>
        <Show keyed when={current()}>
          {(step) => (
            <div class="grid gap-2 motion-safe:animate-reveal">
              <strong aria-live="polite">{step.label}</strong>
              {step.content()}
            </div>
          )}
        </Show>
        <Show when={error()}>
          <p role="alert" class="text-destructive-text">
            {error()}
          </p>
        </Show>
        <div class="flex flex-wrap justify-between">
          <Button
            size="sm"
            variant="ghost"
            type="button"
            class="aria-pressed:bg-secondary aria-pressed:text-foreground"
            disabled={p.busy || !position()}
            onClick={() => move(position() - 1)}
          >
            {p.back}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            type="button"
            class="aria-pressed:bg-secondary aria-pressed:text-foreground"
            disabled={p.busy}
            onClick={next}
          >
            {position() + 1 === p.steps.length ? p.finish : p.next}
          </Button>
        </div>
      </Show>
    </section>
  );
}
