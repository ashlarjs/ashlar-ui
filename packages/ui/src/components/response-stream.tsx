import { cn } from "../lib/utils";
import { Input } from "./input";
import { Button } from "./button";
import { createSignal, createMemo, Show, For } from "solid-js";
import type { JSX } from "@solidjs/web";

export type ResponseStreamProps = {
  status: "idle" | "streaming" | "stopped" | "failed" | "done";
  text: string;
  error?: string;
  meta?: string;
  checkpoints?: Array<{
    id: string;
    wordIndex: number;
    kind: "stopped" | "failed" | "steered";
    detail?: string;
  }>;
  steers?: Array<{ id: string; text: string; wordIndex: number; applied: boolean }>;
  queue?: Array<{ id: string; text: string }>;
  onStop?: () => void;
  onContinue?: () => void;
  onRetry?: () => void;
  onSteer?: (text: string) => void;
  onEnqueue?: (text: string) => void;
  onPromoteQueued?: (id: string) => void;
  onRemoveQueued?: (id: string) => void;
  labels: {
    status: Record<"idle" | "streaming" | "stopped" | "failed" | "done", string>;
    checkpoint: Record<"stopped" | "failed" | "steered", string>;
    wordsUnit: string;
    stop: string;
    continueFromWord: string;
    retryFromWord: string;
    steersHeading: string;
    steerApplied: string;
    steerPending: string;
    queueHeading: string;
    promoteToSteer: string;
    removeQueued: string;
    steerAction: string;
    queueAction: string;
    inputPlaceholder: string;
    emptyText: string;
  };
  class?: string;
};

export function ResponseStream(props: ResponseStreamProps): JSX.Element {
  const [draft, setDraft] = createSignal("");

  const tokens = createMemo(() => {
    if (!props.text) return [];
    const matches = props.text.match(/\S+\s*/g);
    return matches ?? [];
  });

  const cpAt = createMemo(() => {
    const map = new Map<number, NonNullable<ResponseStreamProps["checkpoints"]>>();
    for (const cp of props.checkpoints ?? []) {
      const idx = Math.max(0, Math.min(cp.wordIndex, tokens().length));
      map.set(idx, [...(map.get(idx) ?? []), cp]);
    }
    return map;
  });

  const wordCount = createMemo(() => tokens().length);
  const canCompose = createMemo(() => Boolean(props.onSteer || props.onEnqueue));
  const trimmed = createMemo(() => draft().trim());

  const sendSteer = () => {
    const v = trimmed();
    if (!v || !props.onSteer) return;
    props.onSteer(v);
    setDraft("");
  };
  const sendQueue = () => {
    const v = trimmed();
    if (!v || !props.onEnqueue) return;
    props.onEnqueue(v);
    setDraft("");
  };

  const statusTone = () =>
    props.status === "done"
      ? "text-success-text"
      : props.status === "failed"
        ? "text-destructive-text"
        : "text-muted-foreground";

  const cpTone = (kind: "stopped" | "failed" | "steered") =>
    kind === "failed"
      ? "text-destructive-text border-border bg-muted"
      : kind === "steered"
        ? "text-foreground border-border bg-muted"
        : "text-muted-foreground border-border bg-muted";

  return (
    <article
      data-slot="response-stream"
      class={cn(
        "rounded-lg border border-border bg-card text-foreground overflow-hidden",
        props.class,
      )}
    >
      <header class="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border-b border-border bg-muted/40">
        <div class="flex items-center gap-2 text-ui-sm">
          <span class={`font-medium ${statusTone()}`}>{props.labels.status[props.status]}</span>
          <span class="text-muted-foreground tabular-nums">
            {wordCount()} {props.labels.wordsUnit}
          </span>
          <Show when={props.meta}>{(m) => <span class="text-muted-foreground">· {m()}</span>}</Show>
        </div>
        <div class="flex items-center gap-2">
          <Show when={props.status === "streaming" && props.onStop}>
            <Button size="sm" variant="default" type="button" onClick={() => props.onStop?.()}>
              {props.labels.stop}
            </Button>
          </Show>
          <Show when={props.status === "stopped" && props.onContinue}>
            <Button
              size="sm"
              variant="default"
              type="button"
              class="tabular-nums"
              onClick={() => props.onContinue?.()}
            >
              {props.labels.continueFromWord} {wordCount() + 1}
            </Button>
          </Show>
          <Show when={props.status === "failed" && props.onRetry}>
            <Button
              size="sm"
              variant="default"
              type="button"
              class="tabular-nums"
              onClick={() => props.onRetry?.()}
            >
              {props.labels.retryFromWord} {wordCount() + 1}
            </Button>
          </Show>
        </div>
      </header>

      <div
        class="px-3.5 py-3 text-ui leading-relaxed whitespace-pre-wrap break-words"
        aria-live="polite"
        aria-busy={props.status === "streaming" ? "true" : "false"}
      >
        <Show
          when={tokens().length > 0}
          fallback={<span class="text-muted-foreground text-ui-sm">{props.labels.emptyText}</span>}
        >
          <For each={tokens()}>
            {(tok, i) => (
              <>
                <span>{tok}</span>
                <Show when={cpAt().get(i() + 1)}>
                  {(list) => (
                    <For each={list()}>
                      {(cp) => (
                        <span
                          title={cp.detail ?? props.labels.checkpoint[cp.kind]}
                          class={`inline-flex items-center gap-1 mx-1 px-1.5 py-0.5 rounded border align-baseline text-ui-sm tabular-nums ${cpTone(cp.kind)}`}
                        >
                          <span>{props.labels.checkpoint[cp.kind]}</span>
                          <span class="text-muted-foreground">#{cp.wordIndex}</span>
                        </span>
                      )}
                    </For>
                  )}
                </Show>
              </>
            )}
          </For>
        </Show>
        <Show when={props.status === "streaming"}>
          <span
            class="inline-block w-1.5 h-4 ml-0.5 align-text-bottom rounded bg-primary animate-pulse motion-reduce:animate-none"
            aria-hidden="true"
          />
        </Show>
      </div>

      <Show when={props.status === "failed" && props.error}>
        <div
          role="alert"
          class="mx-3.5 mb-3 rounded-lg border border-border bg-muted px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-ui-sm"
        >
          <span class="text-destructive-text">{props.error}</span>
          <Show when={props.onRetry}>
            <Button
              size="sm"
              variant="ghost"
              type="button"
              class="tabular-nums"
              onClick={() => props.onRetry?.()}
            >
              {props.labels.retryFromWord} {wordCount() + 1}
            </Button>
          </Show>
        </div>
      </Show>

      <Show when={(props.steers?.length ?? 0) > 0}>
        <div class="border-t border-border px-3.5 py-2 bg-muted/30 space-y-1">
          <p class="text-ui-sm text-muted-foreground">{props.labels.steersHeading}</p>
          <For each={props.steers ?? []}>
            {(st) => (
              <div class="flex items-baseline justify-between gap-2 text-ui-sm">
                <span class="text-foreground truncate">{st.text}</span>
                <span
                  class={`shrink-0 tabular-nums ${st.applied ? "text-success-text" : "text-muted-foreground"}`}
                >
                  {st.applied ? props.labels.steerApplied : props.labels.steerPending} #
                  {st.wordIndex}
                </span>
              </div>
            )}
          </For>
        </div>
      </Show>

      <Show when={(props.queue?.length ?? 0) > 0}>
        <div class="border-t border-border px-3.5 py-2 bg-muted/20 space-y-1.5">
          <p class="text-ui-sm text-muted-foreground tabular-nums">
            {props.labels.queueHeading} ({props.queue?.length ?? 0})
          </p>
          <For each={props.queue ?? []}>
            {(q, i) => (
              <div class="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-ui-sm">
                <span class="min-w-0 truncate text-foreground">
                  <span class="text-muted-foreground tabular-nums mr-1.5">{i() + 1}.</span>
                  {q.text}
                </span>
                <div class="flex items-center gap-2 shrink-0">
                  <Show
                    when={
                      props.onPromoteQueued &&
                      (props.status === "streaming" || props.status === "stopped")
                    }
                  >
                    <Button
                      size="sm"
                      variant="ghost"
                      type="button"
                      onClick={() => props.onPromoteQueued?.(q.id)}
                    >
                      {props.labels.promoteToSteer}
                    </Button>
                  </Show>
                  <Show when={props.onRemoveQueued}>
                    <Button
                      size="sm"
                      variant="ghost"
                      type="button"
                      class="hover:text-destructive-text"
                      onClick={() => props.onRemoveQueued?.(q.id)}
                    >
                      {props.labels.removeQueued}
                    </Button>
                  </Show>
                </div>
              </div>
            )}
          </For>
        </div>
      </Show>

      <Show when={canCompose()}>
        <div class="border-t border-border px-3 py-2 flex flex-wrap items-center gap-2 bg-card">
          <Input
            size="sm"
            type="text"
            value={draft()}
            placeholder={props.labels.inputPlaceholder}
            aria-label={props.labels.inputPlaceholder}
            onInput={(e) => setDraft(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && trimmed()) {
                e.preventDefault();
                if (props.status === "streaming" && props.onSteer) sendSteer();
                else sendQueue();
              }
            }}
            class="min-w-0 flex-1"
          />
          <Show
            when={props.onSteer && (props.status === "streaming" || props.status === "stopped")}
          >
            <Button
              size="sm"
              variant="default"
              type="button"
              disabled={!trimmed()}
              aria-disabled={!trimmed() ? "true" : "false"}
              onClick={sendSteer}
            >
              {props.labels.steerAction}
            </Button>
          </Show>
          <Show when={props.onEnqueue}>
            <Button
              size="sm"
              variant="outline"
              type="button"
              disabled={!trimmed()}
              aria-disabled={!trimmed() ? "true" : "false"}
              onClick={sendQueue}
            >
              {props.labels.queueAction}
            </Button>
          </Show>
        </div>
      </Show>
    </article>
  );
}
