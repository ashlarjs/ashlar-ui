import { cn } from "../lib/utils";
import { Button } from "./button";
import { For, Show, createMemo, createSignal } from "solid-js";

export interface AiAnswerSource {
  id: string;
  index: number;
  title: string;
  domain: string;
  excerpt: string;
  publishedAt?: string;
  href?: string;
}

export type AiAnswerRun = { kind: "text"; text: string } | { kind: "citation"; sourceId: string };

export interface AiAnswerBlock {
  id: string;
  runs: readonly AiAnswerRun[];
}

export interface AiAnswerFollowUp {
  id: string;
  label: string;
}

export interface AiAnswerLabels {
  streaming: string;
  sourcesHeading: string;
  copy: string;
  copied: string;
  regenerate: string;
  helpful: string;
  notHelpful: string;
  followUpsHeading: string;
  closePreview: string;
  openSource: string;
  citationPrefix: string;
}

export interface AiAnswerProps {
  /** Classes for the root element. */
  class?: string;
  blocks: readonly AiAnswerBlock[];
  sources: readonly AiAnswerSource[];
  followUps?: readonly AiAnswerFollowUp[];
  streaming?: boolean;
  copied?: boolean;
  feedback?: "up" | "down" | null;
  labels: AiAnswerLabels;
  onCopy?: () => void;
  onRegenerate?: () => void;
  onFeedback?: (value: "up" | "down" | null) => void;
  onFollowUp?: (followUp: AiAnswerFollowUp) => void;
  onSelectSource?: (source: AiAnswerSource) => void;
}

export function AiAnswer(props: AiAnswerProps) {
  const [hoveredId, setHoveredId] = createSignal<string | null>(null);
  const [pinnedId, setPinnedId] = createSignal<string | null>(null);

  const sourceMap = createMemo(() => {
    const map = new Map<string, AiAnswerSource>();
    for (const s of props.sources) map.set(s.id, s);
    return map;
  });

  const activeId = createMemo(() => hoveredId() ?? pinnedId());
  const previewSource = createMemo(() => {
    const id = activeId();
    return id ? sourceMap().get(id) : undefined;
  });

  const togglePin = (source: AiAnswerSource) => {
    const next = pinnedId() === source.id ? null : source.id;
    setPinnedId(next);
    if (next) props.onSelectSource?.(source);
  };

  const toggleFeedback = (value: "up" | "down") => {
    props.onFeedback?.(props.feedback === value ? null : value);
  };

  return (
    <section
      data-slot="ai-answer"
      data-visualization=""
      class={cn(
        "rounded-xl border border-border/60 bg-card shadow-sm p-4 text-ui text-foreground",
        props.class,
      )}
      aria-busy={props.streaming ? "true" : "false"}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setPinnedId(null);
          setHoveredId(null);
        }
      }}
    >
      <Show when={props.streaming}>
        <div class="mb-2 inline-flex items-center gap-2 rounded-lg bg-muted px-2.5 py-1 text-ui-sm text-muted-foreground">
          <span
            class="h-2 w-2 rounded-full bg-primary animate-pulse motion-reduce:animate-none"
            aria-hidden="true"
          />
          <span>{props.labels.streaming}</span>
        </div>
      </Show>

      <div class="space-y-3 leading-relaxed" aria-live="polite">
        <For each={props.blocks}>
          {(block, blockIndex) => (
            <p class="m-0">
              <For each={block.runs}>
                {(run) => (
                  <Show
                    when={run.kind === "citation"}
                    fallback={<span>{run.kind === "text" ? run.text : ""}</span>}
                  >
                    {(_) => {
                      const src = () =>
                        run.kind === "citation" ? sourceMap().get(run.sourceId) : undefined;
                      return (
                        <Show when={src()}>
                          {(source) => {
                            const isActive = () => activeId() === source().id;
                            const isPinned = () => pinnedId() === source().id;
                            return (
                              <Button
                                size="sm"
                                variant="ghost"
                                type="button"
                                class={`mx-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded px-1 align-baseline text-ui-sm font-medium tabular-nums transition-colors motion-reduce:transition-none focus:outline-none focus-key:underline ${
                                  isActive()
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted text-muted-foreground hover:text-foreground"
                                }`}
                                aria-expanded={isPinned() ? "true" : "false"}
                                aria-label={`${props.labels.citationPrefix} ${source().index}: ${source().title}`}
                                onPointerEnter={() => setHoveredId(source().id)}
                                onPointerLeave={() =>
                                  setHoveredId((prev) => (prev === source().id ? null : prev))
                                }
                                onFocus={() => setHoveredId(source().id)}
                                onBlur={() =>
                                  setHoveredId((prev) => (prev === source().id ? null : prev))
                                }
                                onClick={() => togglePin(source())}
                              >
                                {source().index}
                              </Button>
                            );
                          }}
                        </Show>
                      );
                    }}
                  </Show>
                )}
              </For>
              <Show when={props.streaming && blockIndex() === props.blocks.length - 1}>
                <span
                  class="ml-0.5 inline-block h-4 w-1.5 align-middle bg-primary animate-pulse motion-reduce:animate-none"
                  aria-hidden="true"
                />
              </Show>
            </p>
          )}
        </For>
      </div>

      <Show when={previewSource()}>
        {(source) => (
          <div class="mt-3 rounded-lg border border-border bg-muted p-3 text-ui-sm">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-1.5 text-muted-foreground">
                  <span class="inline-flex h-5 min-w-5 items-center justify-center rounded bg-primary px-1 font-medium tabular-nums text-primary-foreground">
                    {source().index}
                  </span>
                  <span class="truncate font-medium text-foreground">{source().title}</span>
                  <span>·</span>
                  <span class="truncate">{source().domain}</span>
                  <Show when={source().publishedAt}>{(date) => <span>· {date()}</span>}</Show>
                </div>
                <p class="mt-1.5 text-foreground">{source().excerpt}</p>
              </div>
              <Show when={pinnedId() === source().id}>
                <Button
                  size="sm"
                  variant="ghost"
                  type="button"
                  class="shrink-0"
                  onClick={() => setPinnedId(null)}
                >
                  {props.labels.closePreview}
                </Button>
              </Show>
            </div>
            <Show when={source().href}>
              {(href) => (
                <a
                  href={/^https?:\/\//i.test(href()) ? href() : undefined}
                  target="_blank"
                  rel="noreferrer"
                  class="mt-2 inline-block text-ui-sm font-medium text-foreground underline-offset-2 hover:underline focus:outline-none focus-key:underline"
                >
                  {props.labels.openSource}
                </a>
              )}
            </Show>
          </div>
        )}
      </Show>

      <Show when={props.sources.length > 0}>
        <div class="mt-4">
          <div class="mb-2 text-ui-sm font-medium text-muted-foreground">
            {props.labels.sourcesHeading}
          </div>
          <div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <For each={props.sources}>
              {(source) => {
                const isActive = () => activeId() === source.id;
                return (
                  <Button
                    size="sm"
                    variant="ghost"
                    type="button"
                    class={`flex h-auto min-w-0 flex-col items-stretch whitespace-normal rounded-lg border p-2.5 text-left transition-colors motion-reduce:transition-none focus:outline-none focus-key:underline ${
                      isActive()
                        ? "border-current bg-muted text-foreground"
                        : "border-border bg-card text-foreground hover:bg-muted"
                    }`}
                    aria-pressed={pinnedId() === source.id ? "true" : "false"}
                    onPointerEnter={() => setHoveredId(source.id)}
                    onPointerLeave={() =>
                      setHoveredId((prev) => (prev === source.id ? null : prev))
                    }
                    onFocus={() => setHoveredId(source.id)}
                    onBlur={() => setHoveredId((prev) => (prev === source.id ? null : prev))}
                    onClick={() => togglePin(source)}
                  >
                    <div class="flex items-center gap-1.5 text-ui-sm text-muted-foreground">
                      <span class="inline-flex h-4 min-w-4 items-center justify-center rounded bg-muted px-1 font-medium tabular-nums text-foreground">
                        {source.index}
                      </span>
                      <span class="truncate">{source.domain}</span>
                    </div>
                    <div class="mt-1 line-clamp-1 text-ui-sm font-medium text-foreground">
                      {source.title}
                    </div>
                    <div class="mt-0.5 line-clamp-2 text-ui-sm text-muted-foreground">
                      {source.excerpt}
                    </div>
                  </Button>
                );
              }}
            </For>
          </div>
        </div>
      </Show>

      <div class="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3 text-ui-sm">
        <Button
          size="sm"
          variant="outline"
          type="button"
          class={`rounded-lg border border-border px-2.5 py-1 hover:bg-muted focus:outline-none focus-key:underline ${
            props.copied ? "text-success-text" : "text-foreground"
          }`}
          onClick={() => props.onCopy?.()}
        >
          {props.copied ? props.labels.copied : props.labels.copy}
        </Button>
        <Button
          size="sm"
          variant="outline"
          type="button"
          class="h-auto whitespace-normal py-1.5"
          disabled={props.streaming}
          onClick={() => props.onRegenerate?.()}
        >
          {props.labels.regenerate}
        </Button>
        <div class="ml-auto flex items-center gap-1.5">
          <Button
            size="sm"
            variant="ghost"
            type="button"
            aria-pressed={props.feedback === "up" ? "true" : "false"}
            class={`rounded-lg border px-2.5 py-1 hover:bg-muted focus:outline-none focus-key:underline ${
              props.feedback === "up"
                ? "border-current text-success-text"
                : "border-border text-muted-foreground"
            }`}
            onClick={() => toggleFeedback("up")}
          >
            {props.labels.helpful}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            type="button"
            aria-pressed={props.feedback === "down" ? "true" : "false"}
            class={`rounded-lg border px-2.5 py-1 hover:bg-muted focus:outline-none focus-key:underline ${
              props.feedback === "down"
                ? "border-current text-destructive-text"
                : "border-border text-muted-foreground"
            }`}
            onClick={() => toggleFeedback("down")}
          >
            {props.labels.notHelpful}
          </Button>
        </div>
      </div>

      <Show when={(props.followUps?.length ?? 0) > 0}>
        <div class="mt-3 border-t border-border pt-3">
          <div class="mb-1.5 text-ui-sm font-medium text-muted-foreground">
            {props.labels.followUpsHeading}
          </div>
          <div class="flex flex-wrap gap-1.5">
            <For each={props.followUps ?? []}>
              {(item) => (
                <Button
                  size="sm"
                  variant="secondary"
                  type="button"
                  class="h-auto max-w-full whitespace-normal py-1.5 text-start"
                  disabled={props.streaming}
                  onClick={() => props.onFollowUp?.(item)}
                >
                  {item.label}
                </Button>
              )}
            </For>
          </div>
        </div>
      </Show>
    </section>
  );
}
