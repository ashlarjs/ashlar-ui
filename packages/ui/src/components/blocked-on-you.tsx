import { cn } from "../lib/utils";
import { Show, For, createSignal, createMemo } from "solid-js";
type Span = {
  id: string;
  label: string;
  start: number;
  duration: number;
  detail?: string;
  lane: string;
  wait?: boolean;
};
export type BlockedOnYouProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  spans: readonly Span[];
  format: (value: number) => string;
  waitLabel: string;
};
export function BlockedOnYou(props: BlockedOnYouProps) {
  const [selected, choose] = createSignal<string>();
  const rows = createMemo(() =>
    props.spans.filter(
      (t) => Number.isFinite(t.start) && Number.isFinite(t.duration) && t.duration >= 0,
    ),
  );
  const groups = createMemo(() => [...new Set(rows().map((t) => t.lane))]);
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
      data-slot="blocked-on-you"
      aria-label={props.title}
      class={cn("grid min-w-0 gap-2 text-ui-sm text-foreground", props.class)}
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <strong class="font-medium">{props.title}</strong>
        <span>
          {props.waitLabel} ·{" "}
          {props.format(
            rows()
              .filter((t) => t.wait)
              .reduce((sum, t) => sum + t.duration, 0),
          )}
        </span>
      </div>
      <div class="relative">
        <For each={groups()}>
          {(lane) => (
            <div class="grid min-h-10 grid-cols-[28%_1fr] border-b border-border/50">
              <span class="my-auto truncate pe-2" title={lane}>
                {lane}
              </span>
              <div class="relative min-w-0 overflow-hidden">
                <For
                  each={rows().filter(
                    (t) =>
                      t.lane === lane &&
                      t.start >= origin() &&
                      t.start + t.duration <= origin() + extent(),
                  )}
                >
                  {(t) => (
                    <button
                      type="button"
                      data-wait={!!t.wait}
                      title={detail(t)}
                      aria-label={detail(t)}
                      aria-pressed={selected() === t.id ? "true" : "false"}
                      onClick={() => {
                        choose(t.id);
                      }}
                      class="absolute inset-y-1 z-10 overflow-hidden rounded-sm text-start text-ui-sm text-primary-foreground outline-none focus-key:ring-2 focus-key:ring-focus aria-pressed:ring-2 aria-pressed:ring-focus motion-safe:transition-[width,height,top,left,opacity,background-color,transform] bg-primary data-[wait=true]:bg-destructive"
                      style={{ left: x(t.start), width: w(t.duration), "min-width": "3px" }}
                    >
                      <span class="block truncate px-1">{t.label}</span>
                    </button>
                  )}
                </For>
              </div>
            </div>
          )}
        </For>
      </div>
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
