/*
 * Conversational Generative UI components (`GenUIMessage`, `GenUIChat`):
 * mixes AshlarUI's ChatMessage prose with live streaming `<GenUIRenderer>` blocks
 * and connects directly to `ChatComposer` and `onAction` round-trips.
 */
import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, For, omit, Show } from "solid-js";
import { ChatComposer } from "@ashlar-ui/ui/components/chat-composer";
import { ChatMessage } from "@ashlar-ui/ui/components/chat-message";
import { Typing } from "@ashlar-ui/ui/components/loading/typing";
import { cn } from "@ashlar-ui/ui/lib/utils";
import { ashlarLibrary } from "./ashlar";
import type { GenUIAction, GenUILibrary } from "./library";
import { splitGenUIBlocks } from "./parser";
import { GenUIRenderer } from "./renderer";

export type GenUIChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
  at?: Date | number;
};

export type GenUIMessageProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> & {
  from: "user" | "assistant";
  /** Raw message text: plain prose, pure OpenUI Lang, or prose mixed with ```openui blocks. */
  content: string;
  /** Component catalog used for OpenUI Lang blocks. Defaults to `ashlarLibrary`. */
  library?: GenUILibrary;
  /** True while tokens are still streaming in. */
  streaming?: boolean;
  /** Timestamp shown under the message once done. */
  at?: Date | number;
  /** Called when a generated button or form triggers an action. */
  onAction?: (action: GenUIAction) => void;
  /** Optional custom renderer for prose blocks (e.g. a Markdown component). */
  renderText?: (text: string, streaming: boolean) => JSX.Element;
};

/**
 * One turn in a Generative UI chat: user bubbles render via AshlarUI `ChatMessage`; assistant
 * turns split into interleaved prose and live `<GenUIRenderer>` blocks while streaming.
 */
export function GenUIMessage(props: GenUIMessageProps) {
  const rest = omit(props, "from", "content", "library", "streaming", "at", "onAction", "renderText", "class");
  const lib = () => props.library ?? ashlarLibrary;
  const blocks = createMemo(() => splitGenUIBlocks(props.content, lib()));

  return (
    <Show
      when={props.from === "assistant"}
      fallback={<ChatMessage from="user" text={props.content} class={props.class} {...rest} />}
    >
      <div
        data-slot="genui-message"
        data-from="assistant"
        data-streaming={props.streaming ? "" : undefined}
        class={cn("flex min-w-0 flex-col gap-3", props.class)}
        {...rest}
      >
        <Show
          when={blocks().length > 0}
          fallback={
            <Show when={props.streaming}>
              <div class="flex items-center gap-2 px-1 py-1 text-muted-foreground">
                <Typing size={22} label="Assistant is responding" />
              </div>
            </Show>
          }
        >
          <For each={blocks()} keyed={(b) => b.id}>
            {(block) => (
              <Show
                when={block().kind === "ui"}
                fallback={
                  props.renderText ? (
                    props.renderText((block() as { kind: "text"; text: string }).text, Boolean(props.streaming))
                  ) : (
                    <ChatMessage
                      from="assistant"
                      text={(block() as { kind: "text"; text: string }).text}
                      streaming={props.streaming}
                      actions={false}
                    />
                  )
                }
              >
                <GenUIRenderer
                  library={lib()}
                  response={(block() as { kind: "ui"; code: string }).code}
                  isStreaming={Boolean(props.streaming) && !(block() as { kind: "ui"; complete: boolean }).complete}
                  onAction={props.onAction}
                />
              </Show>
            )}
          </For>
        </Show>
      </div>
    </Show>
  );
}

export type GenUIChatProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** Conversation messages in chronological order. */
  messages: readonly GenUIChatMessage[];
  /** Called when the user submits a prompt from the composer or clicks a suggestion chip. */
  onSend: (text: string) => void;
  /** Called when a generated UI control inside any assistant message fires an action. */
  onAction?: (action: GenUIAction, messageId: string) => void;
  /** Component catalog used for generated UI blocks. Defaults to `ashlarLibrary`. */
  library?: GenUILibrary;
  /** True while the assistant is streaming a reply. */
  busy?: boolean;
  /** Called when the user presses Stop while `busy`. */
  onStop?: () => void;
  placeholder?: string;
  /** Quick starter prompt chips shown when the transcript is empty. */
  suggestions?: readonly string[];
  /** Custom empty-state element when `messages` is empty. */
  empty?: JSX.Element;
  /** Optional custom prose renderer forwarded to `<GenUIMessage>`. */
  renderText?: (text: string, streaming: boolean) => JSX.Element;
};

/**
 * Complete Generative UI chat surface: scrollable transcript of mixed prose + live AshlarUI
 * components, starter prompt suggestions, and AshlarUI `ChatComposer` with streaming stop control.
 */
export function GenUIChat(props: GenUIChatProps) {
  const rest = omit(
    props,
    "messages",
    "onSend",
    "onAction",
    "library",
    "busy",
    "onStop",
    "placeholder",
    "suggestions",
    "empty",
    "renderText",
    "class",
  );
  let scrollEl: HTMLDivElement | undefined;

  // Keep the latest streamed output in view when the reader is already near the bottom.
  createEffect(
    () => {
      const list = props.messages;
      const last = list[list.length - 1];
      return `${list.length}:${last?.content.length ?? 0}`;
    },
    () => {
      if (!scrollEl) return;
      const distanceFromBottom = scrollEl.scrollHeight - scrollEl.scrollTop - scrollEl.clientHeight;
      if (distanceFromBottom < 180) {
        scrollEl.scrollTop = scrollEl.scrollHeight;
      }
    },
  );

  return (
    <div
      data-slot="genui-chat"
      class={cn(
        "flex h-full min-h-[28rem] w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-background text-foreground",
        props.class,
      )}
      {...rest}
    >
      <div
        ref={scrollEl}
        data-slot="genui-chat-transcript"
        class="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5"
      >
        <Show
          when={props.messages.length > 0}
          fallback={
            <div class="my-auto flex flex-col items-center gap-4 py-8 text-center">
              <Show
                when={props.empty}
                fallback={
                  <div class="flex flex-col gap-1">
                    <p class="text-ui-lg font-medium text-foreground">Ask for a live dashboard, table, or form</p>
                    <p class="text-ui-sm text-muted-foreground">
                      Replies stream prose and interactive AshlarUI components together.
                    </p>
                  </div>
                }
              >
                {props.empty}
              </Show>
              <Show when={props.suggestions?.length}>
                <div class="flex flex-wrap justify-center gap-2">
                  <For each={props.suggestions}>
                    {(prompt) => (
                      <button
                        type="button"
                        onClick={() => props.onSend(prompt)}
                        class="cursor-pointer rounded-full border border-border bg-card px-3.5 py-1.5 text-ui-sm text-foreground transition-colors duration-instant outline-none hover:bg-secondary focus-key:focus-border"
                      >
                        {prompt}
                      </button>
                    )}
                  </For>
                </div>
              </Show>
            </div>
          }
        >
          <For each={props.messages} keyed={(m) => m.id}>
            {(msg) => (
              <GenUIMessage
                from={msg().role}
                content={msg().content}
                library={props.library}
                streaming={msg().streaming}
                at={msg().at}
                renderText={props.renderText}
                onAction={(action) => props.onAction?.(action, msg().id)}
              />
            )}
          </For>
        </Show>
      </div>

      <div class="border-t border-border bg-background/80 p-3 backdrop-blur-sm">
        <ChatComposer
          onSubmit={props.onSend}
          busy={props.busy}
          onStop={props.onStop}
          placeholder={props.placeholder ?? "Ask for a chart, table, or form…"}
        />
      </div>
    </div>
  );
}
