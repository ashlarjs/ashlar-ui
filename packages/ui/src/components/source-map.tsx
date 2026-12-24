import { cn } from "../lib/utils";
import { SegmentedControl } from "./segmented-control";
import { Button } from "./button";
import { For, Show, createEffect, createMemo, createSignal, onSettled, untrack } from "solid-js";

export interface SourceSpan {
  start: number;
  end: number;
}

export interface SourceMapField {
  id: string;
  label: string;
  typeLabel: string;
  value: string | null;
  span?: SourceSpan | null;
  confidence?: number;
  note?: string;
}

export interface SourceMapLabels {
  documentHeading: string;
  fieldsHeading: string;
  notInInput: string;
  allFilter: string;
  groundedFilter: string;
  missingFilter: string;
  groundedCount: string;
  missingCount: string;
  clearSelection: string;
}

export interface SourceMapProps {
  /** Classes for the root element. */
  class?: string;
  documentTitle?: string;
  documentText: string;
  fields: readonly SourceMapField[];
  selectedFieldId?: string | null;
  onSelectField?: (fieldId: string | null) => void;
  labels: SourceMapLabels;
}

interface DocChunk {
  text: string;
  fieldId: string | null;
}

interface ConnectorLine {
  id: string;
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function buildDocChunks(text: string, fields: readonly SourceMapField[]): readonly DocChunk[] {
  const grounded = fields
    .filter(
      (f): f is SourceMapField & { span: SourceSpan } =>
        f.value !== null && !!f.span && f.span.end > f.span.start,
    )
    .map((f) => ({
      fieldId: f.id,
      start: Math.max(0, Math.min(text.length, f.span.start)),
      end: Math.max(0, Math.min(text.length, f.span.end)),
    }))
    .filter((s) => s.end > s.start)
    .sort((a, b) => a.start - b.start);

  const chunks: DocChunk[] = [];
  let cursor = 0;
  for (const item of grounded) {
    if (item.start < cursor) continue;
    if (item.start > cursor) chunks.push({ text: text.slice(cursor, item.start), fieldId: null });
    chunks.push({ text: text.slice(item.start, item.end), fieldId: item.fieldId });
    cursor = item.end;
  }
  if (cursor < text.length) chunks.push({ text: text.slice(cursor), fieldId: null });
  return chunks;
}

export function SourceMap(props: SourceMapProps) {
  const [filter, setFilter] = createSignal<"all" | "grounded" | "missing">("all");
  const [hoveredId, setHoveredId] = createSignal<string | null>(null);
  const [localSelected, setLocalSelected] = createSignal<string | null>(null);
  const [lines, setLines] = createSignal<readonly ConnectorLine[]>([]);

  let rootRef: HTMLDivElement | undefined;
  const spanEls = new Map<string, HTMLElement>();
  const fieldEls = new Map<string, HTMLElement>();

  const selectedId = createMemo(() =>
    props.selectedFieldId !== undefined ? props.selectedFieldId : localSelected(),
  );
  const activeId = createMemo(() => hoveredId() ?? selectedId());
  const chunks = createMemo(() => buildDocChunks(props.documentText, props.fields));

  const counts = createMemo(() => {
    let grounded = 0;
    let missing = 0;
    for (const f of props.fields) {
      if (f.value !== null && f.span) grounded += 1;
      else missing += 1;
    }
    return { grounded, missing };
  });

  const visibleFields = createMemo(() => {
    const mode = filter();
    if (mode === "grounded") return props.fields.filter((f) => f.value !== null && !!f.span);
    if (mode === "missing") return props.fields.filter((f) => f.value === null || !f.span);
    return props.fields;
  });

  const toggleSelect = (id: string) => {
    const next = selectedId() === id ? null : id;
    if (props.selectedFieldId === undefined) setLocalSelected(next);
    props.onSelectField?.(next);
  };

  const measure = () => {
    if (!rootRef) {
      setLines([]);
      return;
    }
    const rootRect = rootRef.getBoundingClientRect();
    const next: ConnectorLine[] = [];
    for (const field of visibleFields()) {
      if (field.value === null || !field.span) continue;
      const sEl = spanEls.get(field.id);
      const fEl = fieldEls.get(field.id);
      if (!sEl?.isConnected || !fEl?.isConnected) continue;
      const sr = sEl.getBoundingClientRect();
      const fr = fEl.getBoundingClientRect();
      const x1 = sr.right - rootRect.left;
      const y1 = sr.top + sr.height / 2 - rootRect.top;
      const x2 = fr.left - rootRect.left;
      const y2 = fr.top + fr.height / 2 - rootRect.top;
      if (x2 <= x1 + 12) continue;
      const dx = Math.max(24, (x2 - x1) * 0.45);
      next.push({
        id: field.id,
        d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${(x1 + dx).toFixed(1)} ${y1.toFixed(1)}, ${(x2 - dx).toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`,
        x1,
        y1,
        x2,
        y2,
      });
    }
    setLines(next);
  };

  createEffect(
    () => [props.documentText, visibleFields()] as const,
    () => untrack(measure),
  );
  onSettled(() => {
    const ro =
      typeof ResizeObserver !== "undefined" && rootRef ? new ResizeObserver(measure) : undefined;
    if (ro && rootRef) ro.observe(rootRef);
    window.addEventListener("resize", measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  });

  return (
    <section
      data-slot="source-map"
      data-visualization=""
      class={cn(
        "@container rounded-xl border border-border/60 bg-card shadow-sm p-4 text-ui text-foreground",
        props.class,
      )}
    >
      <div class="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5 text-ui-sm">
        <div class="flex flex-wrap items-center gap-2 tabular-nums">
          <span class="font-medium text-success-text">
            {counts().grounded} {props.labels.groundedCount}
          </span>
          <span class="text-muted-foreground">·</span>
          <span class="font-medium text-destructive-text">
            {counts().missing} {props.labels.missingCount}
          </span>
        </div>
        <div class="flex items-center gap-1" role="group">
          <SegmentedControl
            size="sm"
            pill={false}
            ariaLabel={props.labels.allFilter}
            value={filter()}
            options={[
              { value: "all", label: props.labels.allFilter },
              { value: "grounded", label: props.labels.groundedFilter },
              { value: "missing", label: props.labels.missingFilter },
            ]}
            onChange={(v) => setFilter(v)}
          />
          <Show when={selectedId() !== null}>
            <Button
              size="sm"
              variant="outline"
              type="button"
              onClick={() => {
                if (props.selectedFieldId === undefined) setLocalSelected(null);
                props.onSelectField?.(null);
              }}
            >
              {props.labels.clearSelection}
            </Button>
          </Show>
        </div>
      </div>

      <div
        ref={(el) => (rootRef = el)}
        class="relative grid grid-cols-1 gap-4 @2xl:grid-cols-[1fr_20rem] @2xl:gap-12"
      >
        <svg
          class="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible @2xl:block"
          aria-hidden="true"
        >
          <For each={lines()}>
            {(line) => {
              const isLit = () => activeId() === line.id;
              const isDim = () => activeId() !== null && activeId() !== line.id;
              return (
                <g
                  class={
                    isLit() ? "text-foreground" : isDim() ? "text-border opacity-30" : "text-border"
                  }
                >
                  <path
                    d={line.d}
                    fill="none"
                    stroke="currentColor"
                    stroke-width={isLit() ? "2.25" : "1.5"}
                  />
                  <circle
                    cx={line.x1}
                    cy={line.y1}
                    r={isLit() ? "3.5" : "2.5"}
                    fill="currentColor"
                  />
                  <circle
                    cx={line.x2}
                    cy={line.y2}
                    r={isLit() ? "3.5" : "2.5"}
                    fill="currentColor"
                  />
                </g>
              );
            }}
          </For>
        </svg>

        <div class="relative z-10 rounded-lg border border-border bg-muted p-3">
          <div class="mb-2 flex items-baseline justify-between gap-2 text-ui-sm text-muted-foreground">
            <span class="font-medium">{props.labels.documentHeading}</span>
            <Show when={props.documentTitle}>
              {(title) => <span class="truncate">{title()}</span>}
            </Show>
          </div>
          <p class="m-0 whitespace-pre-wrap leading-7 text-foreground">
            <For each={chunks()}>
              {(chunk) => (
                <Show when={chunk.fieldId} fallback={<span>{chunk.text}</span>}>
                  {(fid) => {
                    const isLit = () => activeId() === fid();
                    return (
                      <Button
                        size="sm"
                        variant="outline"
                        type="button"
                        ref={(el) => spanEls.set(fid(), el)}
                        aria-pressed={selectedId() === fid() ? "true" : "false"}
                        class={`inline rounded px-1 py-0.5 text-left transition-colors motion-reduce:transition-none focus:outline-none focus-key:underline ${
                          isLit()
                            ? "bg-primary text-primary-foreground"
                            : "border border-border bg-card text-foreground hover:bg-primary hover:text-primary-foreground"
                        }`}
                        onPointerEnter={() => setHoveredId(fid())}
                        onPointerLeave={() =>
                          setHoveredId((prev) => (prev === fid() ? null : prev))
                        }
                        onFocus={() => setHoveredId(fid())}
                        onBlur={() => setHoveredId((prev) => (prev === fid() ? null : prev))}
                        onClick={() => toggleSelect(fid())}
                      >
                        {chunk.text}
                      </Button>
                    );
                  }}
                </Show>
              )}
            </For>
          </p>
        </div>

        <div class="relative z-10">
          <div class="mb-2 text-ui-sm font-medium text-muted-foreground">
            {props.labels.fieldsHeading}
          </div>
          <div class="space-y-2">
            <For each={visibleFields()}>
              {(field) => {
                const isMissing = () => field.value === null || !field.span;
                const isLit = () => activeId() === field.id;
                return (
                  <button
                    type="button"
                    ref={(el) => fieldEls.set(field.id, el)}
                    aria-pressed={selectedId() === field.id ? "true" : "false"}
                    class={`block w-full rounded-lg border p-2.5 text-left transition-colors motion-reduce:transition-none focus:outline-none focus-key:underline ${
                      isMissing()
                        ? isLit()
                          ? "border-dashed border-current bg-muted text-foreground"
                          : "border-dashed border-border bg-muted text-foreground"
                        : isLit()
                          ? "border-current bg-muted text-foreground"
                          : "border-border bg-card text-foreground hover:bg-muted"
                    }`}
                    onPointerEnter={() => setHoveredId(field.id)}
                    onPointerLeave={() => setHoveredId((prev) => (prev === field.id ? null : prev))}
                    onFocus={() => setHoveredId(field.id)}
                    onBlur={() => setHoveredId((prev) => (prev === field.id ? null : prev))}
                    onClick={() => toggleSelect(field.id)}
                  >
                    <div class="flex items-center justify-between gap-2 text-ui-sm">
                      <span class="font-medium text-foreground">{field.label}</span>
                      <span class="rounded bg-muted px-1.5 py-0.5 text-ui-sm text-foreground">
                        {field.typeLabel}
                      </span>
                    </div>
                    <Show
                      when={!isMissing()}
                      fallback={
                        <div class="mt-1 flex items-center justify-between gap-2 text-ui-sm">
                          <span class="font-medium text-destructive-text">
                            {props.labels.notInInput}
                          </span>
                        </div>
                      }
                    >
                      <div class="mt-1 flex items-baseline justify-between gap-2">
                        <span class="font-medium tabular-nums text-foreground">{field.value}</span>
                        <Show when={field.confidence !== undefined}>
                          <span class="text-ui-sm tabular-nums text-success-text">
                            {Math.round((field.confidence ?? 0) * 100)}%
                          </span>
                        </Show>
                      </div>
                    </Show>
                    <Show when={field.note && (isMissing() || isLit())}>
                      <div class="mt-1 text-ui-sm text-muted-foreground">{field.note}</div>
                    </Show>
                  </button>
                );
              }}
            </For>
          </div>
        </div>
      </div>
    </section>
  );
}
