import { cn } from "../lib/utils";
import { Textarea } from "./textarea";
import { Button } from "./button";
import { createMemo, Show, For } from "solid-js";
import type { JSX } from "@solidjs/web";

export type RunControlsProps = {
  status: "idle" | "running" | "stopped" | "failed" | "done";
  mode: "chat" | "act";
  draft: string;
  stoppedAtWord?: number;
  stoppedWordPreview?: string;
  error?: string;
  queue: Array<{ id: string; text: string }>;
  onModeChange: (mode: "chat" | "act") => void;
  onDraftChange: (value: string) => void;
  onSend: (text: string) => void;
  onStop: () => void;
  onResume: () => void;
  onRetry: () => void;
  onSteer: (text: string) => void;
  onQueue: (text: string) => void;
  onPromoteQueued?: (id: string) => void;
  onRemoveQueued?: (id: string) => void;
  labels: {
    status: Record<"idle" | "running" | "stopped" | "failed" | "done", string>;
    modeGroup: string;
    chat: string;
    act: string;
    chatHint: string;
    actHint: string;
    stop: string;
    resume: string;
    retry: string;
    send: string;
    steer: string;
    queue: string;
    wordAnchor: string;
    queueHeading: string;
    promoteToSteer: string;
    removeQueued: string;
    placeholderIdle: string;
    placeholderRunning: string;
    placeholderStopped: string;
    inputLabel: string;
  };
  class?: string;
};

export function RunControls(props: RunControlsProps): JSX.Element {
  const trimmed = createMemo(() => props.draft.trim());
  const hasDraft = createMemo(() => trimmed().length > 0);
  const isActive = createMemo(() => props.status === "running");

  const placeholder = createMemo(() => {
    if (props.status === "running") return props.labels.placeholderRunning;
    if (props.status === "stopped" || props.status === "failed")
      return props.labels.placeholderStopped;
    return props.labels.placeholderIdle;
  });

  const statusTone = () =>
    props.status === "failed"
      ? "text-destructive-text"
      : props.status === "done"
        ? "text-success-text"
        : "text-muted-foreground";

  const submitDraft = (forceQueue = false) => {
    const text = trimmed();
    if (!text) return;
    if (isActive()) {
      if (forceQueue) props.onQueue(text);
      else props.onSteer(text);
    } else if (props.status === "stopped" || props.status === "failed") {
      if (forceQueue) props.onQueue(text);
      else props.onSteer(text);
    } else {
      props.onSend(text);
    }
  };

  const onKeyDown: JSX.EventHandler<HTMLTextAreaElement, KeyboardEvent> = (e) => {
    if (e.key === "Escape" && isActive() && !hasDraft()) {
      e.preventDefault();
      props.onStop();
      return;
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitDraft(e.metaKey || e.ctrlKey);
    }
  };

  return (
    <div
      data-slot="run-controls"
      class={cn(
        "rounded-lg border border-border bg-card text-foreground overflow-hidden",
        props.class,
      )}
    >
      <Show when={props.status !== "idle"}>
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/50 px-3 py-2 text-ui-sm">
          <div class="min-w-0 flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span class={`font-medium ${statusTone()}`}>{props.labels.status[props.status]}</span>
            <Show
              when={
                (props.status === "stopped" || props.status === "failed") &&
                props.stoppedAtWord !== undefined
              }
            >
              <span class="text-muted-foreground tabular-nums">
                {props.labels.wordAnchor} {props.stoppedAtWord}
                <Show when={props.stoppedWordPreview}>{(w) => <span> · “{w()}”</span>}</Show>
              </span>
            </Show>
            <Show when={props.status === "failed" && props.error}>
              {(err) => <span class="text-destructive-text truncate">{err()}</span>}
            </Show>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <Show when={props.status === "stopped"}>
              <Button size="sm" variant="default" type="button" onClick={() => props.onResume()}>
                {props.labels.resume}
              </Button>
            </Show>
            <Show when={props.status === "failed"}>
              <Button size="sm" variant="default" type="button" onClick={() => props.onRetry()}>
                {props.labels.retry}
              </Button>
            </Show>
          </div>
        </div>
      </Show>

      <Show when={props.queue.length > 0}>
        <div class="border-b border-border bg-muted/30 px-3 py-2 space-y-1">
          <p class="text-ui-sm text-muted-foreground tabular-nums">
            {props.labels.queueHeading} ({props.queue.length})
          </p>
          <For each={props.queue}>
            {(item, i) => (
              <div class="flex items-center justify-between gap-2 text-ui-sm">
                <span class="min-w-0 truncate text-foreground">
                  <span class="text-muted-foreground tabular-nums mr-1.5">{i() + 1}.</span>
                  {item.text}
                </span>
                <div class="flex items-center gap-2 shrink-0">
                  <Show
                    when={
                      props.onPromoteQueued &&
                      (props.status === "running" || props.status === "stopped")
                    }
                  >
                    <Button
                      size="sm"
                      variant="ghost"
                      type="button"
                      onClick={() => props.onPromoteQueued?.(item.id)}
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
                      onClick={() => props.onRemoveQueued?.(item.id)}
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

      <div class="p-3 pb-2">
        <Textarea
          rows={2}
          value={props.draft}
          aria-label={props.labels.inputLabel}
          placeholder={placeholder()}
          onInput={(e) => props.onDraftChange(e.currentTarget.value)}
          onKeyDown={onKeyDown}
          class="w-full resize-none bg-transparent text-ui text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 border-t border-border px-3 py-2 bg-muted/20">
        <div class="flex items-center gap-2">
          <div
            role="radiogroup"
            aria-label={props.labels.modeGroup}
            class="inline-flex rounded-lg bg-muted p-0.5 border border-border"
          >
            <Button
              size="sm"
              variant="outline"
              type="button"
              role="radio"
              aria-checked={props.mode === "chat" ? "true" : "false"}
              onClick={() => props.onModeChange("chat")}
              class={`rounded-md px-2.5 py-1 text-ui-sm font-medium focus:outline-none focus-key:underline ${props.mode === "chat" ? "bg-card text-foreground border border-border" : "text-muted-foreground hover:text-foreground"}`}
            >
              {props.labels.chat}
            </Button>
            <Button
              size="sm"
              variant="outline"
              type="button"
              role="radio"
              aria-checked={props.mode === "act" ? "true" : "false"}
              onClick={() => props.onModeChange("act")}
              class={`rounded-md px-2.5 py-1 text-ui-sm font-medium focus:outline-none focus-key:underline ${props.mode === "act" ? "bg-card text-foreground border border-border" : "text-muted-foreground hover:text-foreground"}`}
            >
              {props.labels.act}
            </Button>
          </div>
          <span class="hidden sm:inline text-ui-sm text-muted-foreground">
            {props.mode === "chat" ? props.labels.chatHint : props.labels.actHint}
          </span>
        </div>

        <div class="flex items-center gap-1.5">
          <Show
            when={
              props.status === "running" || props.status === "stopped" || props.status === "failed"
            }
          >
            <Button
              size="sm"
              variant="outline"
              type="button"
              disabled={!hasDraft()}
              aria-disabled={!hasDraft() ? "true" : "false"}
              onClick={() => submitDraft(true)}
            >
              {props.labels.queue}
            </Button>
            <Button
              size="sm"
              variant="outline"
              type="button"
              disabled={!hasDraft()}
              aria-disabled={!hasDraft() ? "true" : "false"}
              onClick={() => submitDraft(false)}
              class={`rounded-lg px-2.5 py-1 text-ui-sm font-medium disabled:opacity-40 focus:outline-none focus-key:underline ${hasDraft() && isActive() ? "bg-primary text-primary-foreground" : "border border-border bg-card text-foreground"}`}
            >
              {props.labels.steer}
            </Button>
          </Show>
          <Show when={props.status === "running"}>
            <Button
              size="sm"
              variant="outline"
              type="button"
              onClick={() => props.onStop()}
              class={`rounded-lg px-2.5 py-1 text-ui-sm font-medium focus:outline-none focus-key:underline ${!hasDraft() ? "bg-primary text-primary-foreground" : "border border-border bg-card text-destructive-text"}`}
            >
              {props.labels.stop}
            </Button>
          </Show>
          <Show when={props.status === "idle" || props.status === "done"}>
            <Button
              size="sm"
              variant="default"
              type="button"
              disabled={!hasDraft()}
              aria-disabled={!hasDraft() ? "true" : "false"}
              onClick={() => submitDraft(false)}
            >
              {props.labels.send}
            </Button>
          </Show>
        </div>
      </div>
    </div>
  );
}
