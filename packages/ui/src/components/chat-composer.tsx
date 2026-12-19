import type { JSX } from "@solidjs/web";
import { Show, createSignal, createUniqueId, omit, untrack } from "solid-js";
import { ArrowUpIcon, StopIcon } from "../icons";
import { cn, composing } from "../lib/utils";
import { GlowBorder } from "./glow-border";
import { WithTooltip } from "./tooltip";
import { useLabels } from "./locale-provider";
import type { UiMessages } from "./locale-provider";

/*
 * ChatComposer: where a message is written. A pill with a field that grows with the text (Enter
 * sends, Shift+Enter breaks the line), slots for controls on either side, and a send button that
 * becomes stop while the agent works. While `busy`, a GlowBorder light orbits the rim.
 *
 *   <ChatComposer onSubmit={send} busy={streaming()} onStop={stop}
 *     start={<ChatComposerAction label="Attach"><PaperclipIcon /></ChatComposerAction>} />
 *
 * Uncontrolled by default (the field clears after a send); pass `value` and `onValueChange` to own
 * the text.
 */

export type ChatComposerLabels = Partial<UiMessages["chatComposer"]>;

export type ChatComposerProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "onSubmit" | "children"> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called with the trimmed text when the reader sends. Not called while busy or when empty. */
  onSubmit: (text: string) => void;
  /** The agent is answering: the light runs and send becomes stop. */
  busy?: boolean;
  /** Called by the stop button. Without it, the send button stays (disabled) while busy. */
  onStop?: () => void;
  placeholder?: string;
  disabled?: boolean;
  /** Controls before the field, e.g. an attach button. */
  start?: JSX.Element;
  /** Controls between the field and send, e.g. a model label. */
  end?: JSX.Element;
  /** A line under the pill: status, a hint, a disclaimer. */
  footer?: JSX.Element;
  labels?: ChatComposerLabels;
};

const circle =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-full transition-[background-color,color,opacity] duration-instant outline-none focus-key:focus-border disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4";

/** A round control for the composer's `start` or `end` slot. */
export function ChatComposerAction(props: JSX.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  const rest = omit(props, "label", "class", "children");
  return (
    <WithTooltip
      type="button"
      tip={props.label}
      aria-label={props.label}
      class={cn(circle, "bg-secondary text-muted-foreground hover:bg-foreground/6 hover:text-foreground", props.class)}
      {...rest}
    >
      {props.children}
    </WithTooltip>
  );
}

export function ChatComposer(props: ChatComposerProps) {
  const labels = useLabels("chatComposer", () => props.labels);
  const rest = omit(
    props,
    "value", "defaultValue", "onValueChange", "onSubmit", "busy", "onStop", "placeholder", "disabled", "start", "end", "footer", "labels", "class",
  );
  const id = createUniqueId();
  const [own, setOwn] = createSignal(untrack(() => props.defaultValue ?? ""));
  const value = () => props.value ?? own();
  const setValue = (v: string) => {
    if (props.value === undefined) setOwn(v);
    props.onValueChange?.(v);
  };
  const empty = () => value().trim() === "";

  const submit = () => {
    if (props.busy || props.disabled || empty()) return;
    const text = value().trim();
    setValue("");
    props.onSubmit(text);
  };

  return (
    <div data-slot="chat-composer" data-busy={props.busy ? "" : undefined} class={cn("flex w-full flex-col gap-2", props.class)} {...rest}>
      <GlowBorder active={!!props.busy} radius={26}>
        <form
          class="flex min-h-13 w-full items-end gap-2 p-2"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          {props.start}
          <label for={id} class="sr-only">
            {labels().message}
          </label>
          <textarea
            id={id}
            rows={1}
            value={value()}
            placeholder={props.placeholder ?? labels().placeholder}
            disabled={props.disabled}
            autocomplete="off"
            onInput={(e) => setValue(e.currentTarget.value)}
            onKeyDown={(e) => {
              // Not mid-composition (IME), so Enter that confirms a candidate doesn't also send.
              if (e.key === "Enter" && !e.shiftKey && !composing(e)) {
                e.preventDefault();
                submit();
              }
            }}
            class={cn(
              "field-sizing-content max-h-40 min-h-9 min-w-0 flex-1 resize-none bg-transparent py-2 text-ui leading-5 text-foreground outline-none placeholder:text-muted-foreground/72 disabled:cursor-not-allowed",
              !props.start && "ps-2",
            )}
          />
          {props.end}
          <Show
            when={props.busy && props.onStop}
            fallback={
              <WithTooltip
                type="submit"
                tip={labels().send}
                aria-label={labels().send}
                disabled={props.disabled || props.busy || empty()}
                class={cn(circle, "bg-primary text-primary-foreground hover:bg-primary/90")}
              >
                <ArrowUpIcon />
              </WithTooltip>
            }
          >
            <WithTooltip
              type="button"
              tip={labels().stop}
              aria-label={labels().stop}
              onClick={() => props.onStop?.()}
              class={cn(circle, "bg-secondary text-foreground hover:bg-foreground/6")}
            >
              <StopIcon />
            </WithTooltip>
          </Show>
        </form>
      </GlowBorder>
      <Show when={props.footer}>
        <div data-slot="chat-composer-footer" class="flex min-h-6 items-center justify-between gap-3 px-3 text-ui-sm text-muted-foreground">
          {props.footer}
        </div>
      </Show>
    </div>
  );
}
