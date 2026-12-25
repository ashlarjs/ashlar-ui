import { cn } from "../lib/utils";
import { Show, For, createSignal, createMemo } from "solid-js";
type Span = { id: string; label: string; start: number; duration: number; detail?: string };
export type InferenceTraceProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  spans: readonly Span[];
  format: (value: number) => string;
  firstToken?: number;
  firstTokenLabel: string;
};
export function InferenceTrace(props: InferenceTraceProps) {
  const [selected, choose] = createSignal<string>();
  const rows = createMemo(() =>
    props.spans.filter(
      (t) => Number.isFinite(t.start) && Number.isFinite(t.duration) && t.duration >= 0,
    ),
  );

  const active = () => rows().find((t) => t.id === selected());
  const origin = () => Math.min(0, ...rows().map((t) => t.start));
  const extent = () => Math.max(1, ...rows().map((t) => t.start + t.duration - origin()));
  const w = (n: number) => (100 * n) / extent() + "%";
  const x = (n: number) => w(n - origin());
  const detail = (t: Span) =>
    [t.label, props.format(t.duration), t.detail].filter(Boolean).join(" · ");
  return (
    <section
      data-visualization=""
      data-slot="inference-trace"
      aria-label={props.title}
      class={cn("grid min-w-0 gap-2 text-ui-sm text-foreground", props.class)}
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <strong class="font-medium">{props.title}</strong>
        <Show when={props.firstToken != null}>
          <span>
            {props.firstTokenLabel} · {props.format(props.firstToken!)}
          </span>
        </Show>
      </div>
      <For each={rows()}>
        {(t) => (
          <button
            type="button"
            class="grid min-h-9 w-full grid-cols-[30%_1fr_auto] items-stretch gap-2 rounded-md px-1 text-start motion-safe:transition-colors hover:bg-muted/60 focus-key:underline aria-pressed:bg-muted"
            aria-pressed={selected() === t.id ? "true" : "false"}
            onClick={() => choose(t.id)}
          >
            <span class="my-auto truncate" title={t.label}>
              {t.label}
            </span>
            <span class="relative overflow-hidden">
              <Show when={props.firstToken != null}>
                <span
                  class="absolute inset-y-0 z-10 border-s border-dashed border-foreground"
                  style={{ left: x(props.firstToken!) }}
                />
              </Show>
              <span
                class="absolute inset-y-2 rounded-sm motion-safe:transition-[width,height,top,left,opacity,background-color,transform] bg-primary/70"
                style={{ left: x(t.start), width: w(t.duration), "min-width": "2px" }}
              ></span>
            </span>
            <span class="my-auto tabular-nums">{props.format(t.duration)}</span>
          </button>
        )}
      </For>
      <div class="flex justify-between tabular-nums text-muted-foreground">
        <span>{props.format(origin())}</span>
        <span>{props.format(origin() + extent())}</span>
      </div>
      <Show when={active()}>
        {(v) => (
          <p role="status" class="rounded-lg bg-muted p-2 [overflow-wrap:anywhere]">
            {detail(v())}
          </p>
        )}
      </Show>
    </section>
  );
}
