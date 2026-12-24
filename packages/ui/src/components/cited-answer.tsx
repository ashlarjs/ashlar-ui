import { cn } from "../lib/utils";
import { Button } from "./button";
import { For, Show, createMemo, createSignal } from "solid-js";

export interface CitedSentence {
  id: string;
  text: string;
  citationIds: readonly string[];
}

export interface CitedPassage {
  id: string;
  number: number;
  sourceTitle: string;
  sourceMeta: string;
  passage: string;
  matchedTerms: readonly string[];
}

export interface CitedAnswerLabels {
  answerHeading: string;
  sourcesHeading: string;
  expandHint: string;
  matchedWordsLabel: string;
  collapse: string;
  expand: string;
  citationAriaPrefix: string;
}

export interface CitedAnswerProps {
  /** Classes for the root element. */
  class?: string;
  sentences: readonly CitedSentence[];
  citations: readonly CitedPassage[];
  expandedId?: string | null;
  onExpandedChange?: (id: string | null) => void;
  labels: CitedAnswerLabels;
}

interface MarkedPart {
  text: string;
  hit: boolean;
}

function splitMarked(
  passage: string,
  terms: readonly string[],
): { parts: readonly MarkedPart[]; hits: number } {
  const needles = [...terms]
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  if (needles.length === 0) return { parts: [{ text: passage, hit: false }], hits: 0 };
  const lower = passage.toLowerCase();
  const parts: MarkedPart[] = [];
  let i = 0;
  let plainStart = 0;
  let hits = 0;
  while (i < passage.length) {
    let matchedLen = 0;
    for (const needle of needles) {
      if (lower.startsWith(needle, i)) {
        matchedLen = needle.length;
        break;
      }
    }
    if (matchedLen > 0) {
      if (i > plainStart) parts.push({ text: passage.slice(plainStart, i), hit: false });
      parts.push({ text: passage.slice(i, i + matchedLen), hit: true });
      hits += 1;
      i += matchedLen;
      plainStart = i;
    } else {
      i += 1;
    }
  }
  if (plainStart < passage.length) parts.push({ text: passage.slice(plainStart), hit: false });
  return { parts, hits };
}

export function CitedAnswer(props: CitedAnswerProps) {
  const [hoveredId, setHoveredId] = createSignal<string | null>(null);
  const [localExpanded, setLocalExpanded] = createSignal<string | null>(null);

  const expandedId = createMemo(() =>
    props.expandedId !== undefined ? props.expandedId : localExpanded(),
  );
  const activeId = createMemo(() => hoveredId() ?? expandedId());

  const citationMap = createMemo(() => {
    const map = new Map<string, CitedPassage>();
    for (const c of props.citations) map.set(c.id, c);
    return map;
  });

  const toggleExpand = (id: string) => {
    const next = expandedId() === id ? null : id;
    if (props.expandedId === undefined) setLocalExpanded(next);
    props.onExpandedChange?.(next);
  };

  return (
    <section
      data-slot="cited-answer"
      data-visualization=""
      class={cn(
        "rounded-xl border border-border/60 bg-card shadow-sm p-4 text-ui text-foreground",
        props.class,
      )}
    >
      <div class="grid grid-cols-1 gap-4 md:grid-cols-[1fr_20rem]">
        <div>
          <div class="mb-2 flex items-baseline justify-between gap-2">
            <h3 class="m-0 text-ui-sm font-medium text-muted-foreground">
              {props.labels.answerHeading}
            </h3>
            <span class="text-ui-sm text-muted-foreground">{props.labels.expandHint}</span>
          </div>
          <p class="m-0 leading-relaxed">
            <For each={props.sentences}>
              {(sentence, idx) => {
                const isLit = () => {
                  const id = activeId();
                  return id !== null && sentence.citationIds.includes(id);
                };
                return (
                  <>
                    <Show when={idx() > 0}> </Show>
                    <span
                      class={`rounded px-0.5 transition-colors motion-reduce:transition-none ${
                        isLit()
                          ? "bg-muted text-foreground underline decoration-2 underline-offset-4"
                          : ""
                      }`}
                    >
                      {sentence.text}
                    </span>
                    <For each={sentence.citationIds}>
                      {(cid) => {
                        const cit = () => citationMap().get(cid);
                        return (
                          <Show when={cit()}>
                            {(item) => {
                              const isActive = () => activeId() === item().id;
                              const isExpanded = () => expandedId() === item().id;
                              return (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  type="button"
                                  class={`ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded px-1 align-baseline text-ui-sm font-medium tabular-nums transition-colors motion-reduce:transition-none focus:outline-none focus-key:underline ${
                                    isActive()
                                      ? "bg-primary text-primary-foreground"
                                      : "bg-muted text-muted-foreground hover:text-foreground"
                                  }`}
                                  aria-expanded={isExpanded() ? "true" : "false"}
                                  aria-label={`${props.labels.citationAriaPrefix} ${item().number}: ${item().sourceTitle}`}
                                  onPointerEnter={() => setHoveredId(item().id)}
                                  onPointerLeave={() =>
                                    setHoveredId((prev) => (prev === item().id ? null : prev))
                                  }
                                  onFocus={() => setHoveredId(item().id)}
                                  onBlur={() =>
                                    setHoveredId((prev) => (prev === item().id ? null : prev))
                                  }
                                  onClick={() => toggleExpand(item().id)}
                                >
                                  {item().number}
                                </Button>
                              );
                            }}
                          </Show>
                        );
                      }}
                    </For>
                  </>
                );
              }}
            </For>
          </p>
        </div>

        <aside class="border-t border-border pt-3 md:border-l md:border-t-0 md:pl-4 md:pt-0">
          <div class="mb-2 text-ui-sm font-medium text-muted-foreground">
            {props.labels.sourcesHeading}
          </div>
          <div class="space-y-2">
            <For each={props.citations}>
              {(item) => {
                const isActive = () => activeId() === item.id;
                const isExpanded = () => expandedId() === item.id;
                const marked = createMemo(() => splitMarked(item.passage, item.matchedTerms));
                return (
                  <div
                    class={`rounded-lg border p-2.5 transition-colors motion-reduce:transition-none ${
                      isActive()
                        ? "border-current bg-muted text-foreground"
                        : "border-border bg-card text-foreground"
                    }`}
                    onPointerEnter={() => setHoveredId(item.id)}
                    onPointerLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                  >
                    <button
                      type="button"
                      class="flex w-full items-start justify-between gap-2 text-left focus:outline-none focus-key:underline"
                      aria-expanded={isExpanded() ? "true" : "false"}
                      onFocus={() => setHoveredId(item.id)}
                      onBlur={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                      onClick={() => toggleExpand(item.id)}
                    >
                      <div class="min-w-0">
                        <div class="flex items-center gap-1.5">
                          <span
                            class={`inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded px-1 text-ui-sm font-medium tabular-nums ${
                              isActive()
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-foreground"
                            }`}
                          >
                            {item.number}
                          </span>
                          <span class="truncate text-ui-sm font-medium text-foreground">
                            {item.sourceTitle}
                          </span>
                        </div>
                        <div class="mt-0.5 truncate text-ui-sm text-muted-foreground">
                          {item.sourceMeta}
                        </div>
                      </div>
                      <span class="shrink-0 text-ui-sm text-muted-foreground">
                        {isExpanded() ? props.labels.collapse : props.labels.expand}
                      </span>
                    </button>

                    <Show when={isExpanded()}>
                      <div class="mt-2 border-t border-border pt-2">
                        <blockquote class="m-0 rounded-lg bg-card p-2.5 text-ui-sm leading-relaxed text-foreground">
                          <For each={marked().parts}>
                            {(part) => (
                              <Show when={part.hit} fallback={<span>{part.text}</span>}>
                                <mark class="rounded bg-primary px-1 text-primary-foreground">
                                  {part.text}
                                </mark>
                              </Show>
                            )}
                          </For>
                        </blockquote>
                        <div class="mt-1.5 text-ui-sm tabular-nums text-success-text">
                          {marked().hits} {props.labels.matchedWordsLabel}
                        </div>
                      </div>
                    </Show>
                  </div>
                );
              }}
            </For>
          </div>
        </aside>
      </div>
    </section>
  );
}
