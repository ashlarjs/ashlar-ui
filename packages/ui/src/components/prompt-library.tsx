import { cn } from "../lib/utils";
import { Button } from "./button";
import { Input } from "./input";
import { createSignal, createMemo, Show, For } from "solid-js";

export type PromptTemplate = {
  id: string;
  title: string;
  category?: string;
  body: string;
  placeholders?: Record<string, string>;
};
export type PromptLibraryLabels = {
  searchPlaceholder: string;
  tooLong?: string;
  emptyTemplates: string;
  fillHeading: string;
  assembledHeading: string;
  progress: (filled: number, total: number) => string;
  ready: string;
  usePrompt: string;
  reset: string;
  variableInputLabel: (name: string) => string;
  varCount: (count: number) => string;
};
export type PromptLibraryProps = {
  /** Classes for the root element. */
  class?: string;
  maxLength?: number;
  templates: PromptTemplate[];
  selectedId: string;
  values: Record<string, string>;
  labels: PromptLibraryLabels;
  onSelectTemplate: (id: string) => void;
  onValueChange: (key: string, value: string) => void;
  onResetValues: () => void;
  onUse: (assembled: string, template: PromptTemplate) => void;
};

type Seg = { kind: "text"; value: string } | { kind: "var"; key: string };
const VAR_RE = /(\{[a-zA-Z0-9_.-]+\})/g;

function parseTemplate(body: string): Seg[] {
  const out: Seg[] = [];
  let last = 0;
  for (const m of body.matchAll(VAR_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push({ kind: "text", value: body.slice(last, idx) });
    out.push({ kind: "var", key: m[0].slice(1, -1) });
    last = idx + m[0].length;
  }
  if (last < body.length) out.push({ kind: "text", value: body.slice(last) });
  return out;
}

function uniqueVars(body: string): string[] {
  const keys = new Set<string>();
  for (const s of parseTemplate(body)) if (s.kind === "var") keys.add(s.key);
  return [...keys];
}

export function PromptLibrary(props: PromptLibraryProps) {
  const [search, setSearch] = createSignal("");
  const filtered = createMemo(() => {
    const q = search().trim().toLowerCase();
    return props.templates.filter(
      (t) =>
        !q ||
        t.title.toLowerCase().includes(q) ||
        (t.category ?? "").toLowerCase().includes(q) ||
        t.body.toLowerCase().includes(q),
    );
  });
  const selected = createMemo(
    () => props.templates.find((t) => t.id === props.selectedId) ?? filtered()[0],
  );
  const segments = createMemo(() => parseTemplate(selected()?.body ?? ""));
  const varKeys = createMemo(() => uniqueVars(selected()?.body ?? ""));
  const read = (key: string) => (Object.hasOwn(props.values, key) ? props.values[key] : "");
  const filledCount = createMemo(() => varKeys().filter((k) => read(k).trim().length > 0).length);
  const allFilled = createMemo(() => varKeys().length === 0 || filledCount() === varKeys().length);
  const hasAny = createMemo(() => varKeys().some((k) => read(k).length > 0));
  const pct = createMemo(() =>
    varKeys().length === 0 ? 100 : Math.round((filledCount() / varKeys().length) * 100),
  );
  const assembled = createMemo(() =>
    segments()
      .map((s) => (s.kind === "text" ? s.value : read(s.key).trim() || `{${s.key}}`))
      .join(""),
  );

  const usable = () => allFilled() && assembled().length <= (props.maxLength ?? Infinity);
  return (
    <section
      data-slot="prompt-library"
      class={cn(
        "grid w-full min-w-0 grid-cols-1 overflow-hidden rounded-lg border border-border bg-card text-foreground md:grid-cols-[210px_minmax(0,1fr)]",
        props.class,
      )}
    >
      <aside class="flex min-w-0 flex-col border-b border-border bg-muted/40 md:border-b-0 md:border-r">
        <div class="border-b border-border p-2.5">
          <Input
            size="sm"
            type="search"
            value={search()}
            aria-label={props.labels.searchPlaceholder}
            placeholder={props.labels.searchPlaceholder}
            onInput={(e) => setSearch(e.currentTarget.value)}
            class="w-full"
          />
        </div>
        <div
          role="group"
          aria-label={props.labels.searchPlaceholder}
          class="flex max-h-40 min-w-0 flex-col gap-1 overflow-y-auto p-1.5 md:max-h-96"
        >
          <Show
            when={filtered().length > 0}
            fallback={
              <p class="px-2 py-3 text-ui-sm text-muted-foreground">
                {props.labels.emptyTemplates}
              </p>
            }
          >
            <For each={filtered()}>
              {(tpl) => {
                const active = () => selected()?.id === tpl.id;
                const count = () => uniqueVars(tpl.body).length;
                return (
                  <button
                    type="button"
                    aria-pressed={active() ? "true" : "false"}
                    onClick={() => props.onSelectTemplate(tpl.id)}
                    class={`shrink-0 rounded-lg px-2.5 py-2 text-left transition-colors motion-reduce:transition-none outline-none focus-key:underline md:w-full ${active() ? "bg-card text-foreground shadow-xs border border-border" : "border border-transparent text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                  >
                    <div class="truncate text-ui-sm font-medium text-foreground">{tpl.title}</div>
                    <div class="mt-0.5 hidden md:flex items-center justify-between gap-2 text-ui-sm text-muted-foreground">
                      <span class="truncate">{tpl.category ?? ""}</span>
                      <span class="shrink-0 tabular-nums">{props.labels.varCount(count())}</span>
                    </div>
                  </button>
                );
              }}
            </For>
          </Show>
        </div>
      </aside>

      <Show when={selected()}>
        {(tpl) => (
          <div class="flex min-w-0 flex-col gap-3 p-3.5">
            <header class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="text-ui font-medium text-foreground">{tpl().title}</h3>
                <p class="text-ui-sm text-muted-foreground">{props.labels.fillHeading}</p>
              </div>
              <Show when={hasAny()}>
                <Button
                  size="sm"
                  variant="outline"
                  type="button"
                  onClick={() => props.onResetValues()}
                >
                  {props.labels.reset}
                </Button>
              </Show>
            </header>

            <div class="rounded-lg border border-border bg-card p-3 text-ui leading-loose text-foreground">
              <For each={segments()}>
                {(seg) => {
                  if (seg.kind === "text") return <span>{seg.value}</span>;
                  const val = () => read(seg.key);
                  const ph = () => tpl().placeholders?.[seg.key] ?? seg.key;
                  const filled = () => val().trim().length > 0;
                  return (
                    <Input
                      size="sm"
                      type="text"
                      value={val()}
                      placeholder={ph()}
                      aria-label={props.labels.variableInputLabel(seg.key)}
                      style={{
                        width: `${Math.max(val().length, Math.min(ph().length, 10), 4) + 2}ch`,
                      }}
                      onInput={(e) => props.onValueChange(seg.key, e.currentTarget.value)}
                      class={`mx-0.5 inline-block max-w-full rounded-md border px-1.5 py-0.5 text-ui leading-snug align-baseline transition-colors motion-reduce:transition-none placeholder:text-muted-foreground outline-none focus-key:underline ${filled() ? "border-border bg-muted text-foreground" : "border-primary/40 bg-primary/10 text-foreground"}`}
                    />
                  );
                }}
              </For>
            </div>

            <div class="space-y-2 rounded-lg border border-border bg-muted/50 p-3">
              <div class="flex items-center justify-between gap-2 text-ui-sm">
                <span class="font-medium text-muted-foreground">
                  {props.labels.assembledHeading}
                </span>
                <span
                  class={`tabular-nums ${allFilled() ? "text-success-text" : "text-muted-foreground"}`}
                >
                  {allFilled() && !usable()
                    ? props.labels.tooLong
                    : allFilled()
                      ? props.labels.ready
                      : props.labels.progress(filledCount(), varKeys().length)}
                </span>
              </div>
              <div class="h-1 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <div
                  class="h-full bg-primary transition-all motion-reduce:transition-none"
                  style={{ width: `${pct()}%` }}
                />
              </div>
              <p class="whitespace-pre-wrap [overflow-wrap:anywhere] text-ui leading-relaxed text-foreground">
                <For each={segments()}>
                  {(seg) => {
                    if (seg.kind === "text") return <span>{seg.value}</span>;
                    const val = () => read(seg.key).trim();
                    return (
                      <Show
                        when={val()}
                        fallback={
                          <span class="text-muted-foreground underline decoration-dashed underline-offset-4">{`{${seg.key}}`}</span>
                        }
                      >
                        <span class="font-medium text-foreground">{val()}</span>
                      </Show>
                    );
                  }}
                </For>
              </p>
            </div>

            <footer class="flex items-center justify-end">
              <Button
                size="sm"
                variant="default"
                type="button"
                disabled={!usable()}
                aria-disabled={usable() ? "false" : "true"}
                onClick={() => props.onUse(assembled(), tpl())}
              >
                {props.labels.usePrompt}
              </Button>
            </footer>
          </div>
        )}
      </Show>
    </section>
  );
}
