import { cn } from "../lib/utils";
import { Textarea } from "./textarea";
import { Button } from "./button";
import { createMemo, Show, For } from "solid-js";
import type { JSX } from "@solidjs/web";

export type WritingAssistantProps = {
  /** Classes for the root element. */
  class?: string;
  messages: readonly {
    id: string;
    role: "user" | "assistant";
    content: string;
    streaming?: boolean;
  }[];
  suggestions: readonly { id: string; label: string; prompt: string }[];
  draft: string;
  streaming: boolean;
  dictating: boolean;
  dictationLevels: readonly number[];
  dictationPreview?: string;
  onDraftChange: (value: string) => void;
  onSend: (text: string) => void;
  onStopStreaming: () => void;
  onSelectSuggestion: (id: string) => void;
  onToggleDictation: () => void;
  onApplyReply?: (id: string) => void;
  onClear?: () => void;
  labels: {
    title: string;
    subtitle: string;
    placeholder: string;
    send: string;
    stop: string;
    dictateStart: string;
    dictateStop: string;
    dictatingStatus: string;
    streamingStatus: string;
    readyStatus: string;
    suggestionsLabel: string;
    applyReply: string;
    clear: string;
    emptyPrompt: string;
    logAria: string;
  };
};

export function WritingAssistant(props: WritingAssistantProps): JSX.Element {
  const canSend = createMemo(() => props.draft.trim().length > 0 && !props.streaming);
  const statusLabel = createMemo(() =>
    props.dictating
      ? props.labels.dictatingStatus
      : props.streaming
        ? props.labels.streamingStatus
        : props.labels.readyStatus,
  );
  const submit = () => {
    const text = props.draft.trim();
    if (!text || props.streaming) return;
    props.onSend(text);
  };

  return (
    <div data-slot="writing-assistant" class={cn("relative w-full max-w-xl", props.class)}>
      <style>{`@keyframes wa-blink{0%,49%{opacity:1}50%,100%{opacity:.15}}.wa-caret{animation:wa-blink .9s step-end infinite}@media(prefers-reduced-motion:reduce){.wa-caret{animation:none}}`}</style>
      <div
        aria-hidden="true"
        class={`pointer-events-none absolute -inset-1 rounded-lg bg-gradient-to-br from-primary/25 via-muted to-primary/20 blur-md transition-opacity duration-300 motion-reduce:transition-none ${props.streaming || props.dictating ? "opacity-90" : "opacity-55"}`}
      />
      <section
        data-visualization=""
        class="relative rounded-lg bg-gradient-to-br from-primary/30 via-border to-primary/20 p-px"
      >
        <div class="rounded-lg bg-card text-foreground overflow-hidden">
          <div class="flex items-center justify-between gap-2 border-b border-border bg-muted px-3.5 py-2.5">
            <div class="min-w-0">
              <h3 class="truncate text-ui font-medium text-foreground">{props.labels.title}</h3>
              <p class="truncate text-ui-sm text-muted-foreground">{props.labels.subtitle}</p>
            </div>
            <div class="flex shrink-0 items-center gap-2">
              <span
                class={`text-ui-sm ${props.dictating ? "text-destructive-text" : "text-muted-foreground"}`}
              >
                {statusLabel()}
              </span>
              <Show when={props.messages.length > 0 && props.onClear}>
                <Button size="sm" variant="outline" type="button" onClick={() => props.onClear?.()}>
                  {props.labels.clear}
                </Button>
              </Show>
            </div>
          </div>

          <div
            role="log"
            aria-label={props.labels.logAria}
            aria-live="polite"
            aria-busy={props.streaming ? "true" : "false"}
            class="max-h-60 space-y-2.5 overflow-y-auto p-3.5"
          >
            <Show when={props.messages.length === 0}>
              <p class="py-4 text-center text-ui-sm text-muted-foreground">
                {props.labels.emptyPrompt}
              </p>
            </Show>
            <For each={props.messages}>
              {(msg) => (
                <div
                  class={`flex flex-col gap-1 ${msg.role === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    class={`max-w-[88%] rounded-lg px-3 py-2 text-ui-sm leading-relaxed ${msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}
                  >
                    <span>{msg.content}</span>
                    <Show when={msg.streaming}>
                      <span
                        aria-hidden="true"
                        class="wa-caret ml-0.5 inline-block h-3.5 w-1.5 align-middle bg-foreground"
                      />
                    </Show>
                  </div>
                  <Show when={msg.role === "assistant" && !msg.streaming && props.onApplyReply}>
                    <Button
                      size="sm"
                      variant="ghost"
                      type="button"
                      onClick={() => props.onApplyReply?.(msg.id)}
                    >
                      {props.labels.applyReply}
                    </Button>
                  </Show>
                </div>
              )}
            </For>
          </div>

          <Show when={props.suggestions.length > 0}>
            <div
              aria-label={props.labels.suggestionsLabel}
              class="flex flex-wrap gap-1.5 border-t border-border px-3.5 py-2"
            >
              <For each={props.suggestions}>
                {(item) => (
                  <Button
                    size="sm"
                    variant="outline"
                    type="button"
                    disabled={props.streaming}
                    onClick={() => props.onSelectSuggestion(item.id)}
                  >
                    {item.label}
                  </Button>
                )}
              </For>
            </div>
          </Show>

          <div class="border-t border-border bg-muted p-3">
            <Show when={props.dictating}>
              <div class="mb-2 flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-ui-sm">
                <div class="flex min-w-0 items-center gap-2">
                  <span
                    class="h-2 w-2 shrink-0 rounded-full bg-destructive-text"
                    aria-hidden="true"
                  />
                  <span class="truncate text-foreground">
                    {props.dictationPreview || props.labels.dictatingStatus}
                  </span>
                </div>
                <div class="flex h-4 shrink-0 items-end gap-0.5" aria-hidden="true">
                  <For each={props.dictationLevels}>
                    {(lvl) => (
                      <span
                        style={{ height: `${Math.max(20, Math.min(100, Math.round(lvl * 100)))}%` }}
                        class="w-1 rounded-full bg-primary transition-[height] duration-150 motion-reduce:transition-none"
                      />
                    )}
                  </For>
                </div>
              </div>
            </Show>
            <Textarea
              rows={2}
              value={props.draft}
              placeholder={props.labels.placeholder}
              aria-label={props.labels.placeholder}
              onInput={(e) => props.onDraftChange(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                }
              }}
              class="w-full resize-none rounded-lg border border-border bg-card px-2.5 py-2 text-ui-sm text-foreground outline-none focus-key:underline"
            />
            <div class="mt-2 flex items-center justify-between gap-2">
              <Button
                size="sm"
                variant="outline"
                type="button"
                aria-pressed={props.dictating ? "true" : "false"}
                onClick={() => props.onToggleDictation()}
                class={`inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1 text-ui-sm outline-none focus-key:underline ${props.dictating ? "bg-card font-medium text-destructive-text" : "bg-card text-foreground"}`}
              >
                <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" class="shrink-0">
                  <rect x="6" y="2" width="4" height="7" rx="2" fill="currentColor" />
                  <path
                    d="M4 7.5a4 4 0 0 0 8 0M8 11.5v2.5"
                    stroke="currentColor"
                    stroke-width="1.5"
                    fill="none"
                    stroke-linecap="round"
                  />
                </svg>
                <span>
                  {props.dictating ? props.labels.dictateStop : props.labels.dictateStart}
                </span>
              </Button>
              <Show
                when={props.streaming}
                fallback={
                  <Button
                    size="sm"
                    variant="default"
                    type="button"
                    disabled={!canSend()}
                    onClick={submit}
                  >
                    {props.labels.send}
                  </Button>
                }
              >
                <Button
                  size="sm"
                  variant="outline"
                  type="button"
                  onClick={() => props.onStopStreaming()}
                  class="text-destructive-text"
                >
                  {props.labels.stop}
                </Button>
              </Show>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
