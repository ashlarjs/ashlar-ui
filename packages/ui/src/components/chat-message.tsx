import type { JSX } from "@solidjs/web";
import { For, Show, createMemo, createSignal, omit, onCleanup, onSettled, untrack } from "solid-js";
import { CheckIcon, CopyIcon, Volume2Icon, VolumeXIcon } from "../icons";
import { reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";
import { WithTooltip } from "./tooltip";
import { useFormatLocale, useLabels } from "./locale-provider";
import type { UiMessages } from "./locale-provider";

/*
 * ChatMessage: one turn in a chat transcript.
 *
 *   <ChatMessage from="user" text="Why did Tuesday go red?" />
 *   <ChatMessage from="assistant" text={reply()} streaming={!done()} at={sentAt} />
 *
 * A user turn is a bubble on the end side. An assistant turn is plain text, a paragraph per line:
 * while `streaming`, each new line softens in out of a blur once and then only grows, so nothing on
 * screen re-animates as tokens arrive. Below it sit copy and read-aloud, shown on hover or keyboard
 * focus (always mounted, so they're reachable by Tab and the layout doesn't shift). Pass `actions`
 * to replace them, or `actions={false}` to leave them out.
 */

export type ChatMessageLabels = Partial<UiMessages["chatMessage"]>;

export type ChatMessageProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> & {
  from: "user" | "assistant";
  text: string;
  /** The reply is still arriving: new lines animate in and the actions stay hidden. */
  streaming?: boolean;
  /** When it was sent, shown after the actions as a relative time. */
  at?: Date | number;
  /** Replaces copy and read-aloud; `false` removes the row. Assistant turns only. */
  actions?: JSX.Element | false;
  labels?: ChatMessageLabels;
};

const EASE = "cubic-bezier(0.22, 0.61, 0.36, 1)";

export function ChatMessage(props: ChatMessageProps) {
  const rest = omit(props, "from", "text", "streaming", "at", "actions", "labels", "class");
  return (
    <Show
      when={props.from === "assistant"}
      fallback={
        <div data-slot="chat-message" data-from="user" class={cn("flex justify-end", props.class)} {...rest}>
          <p class="w-fit max-w-[75%] rounded-2xl border border-border bg-card px-3 py-2.5 text-ui break-words whitespace-pre-wrap text-foreground shadow-raised">
            {props.text}
          </p>
        </div>
      }
    >
      <div data-slot="chat-message" data-from="assistant" class={cn("group/message flex flex-col gap-1 px-1", props.class)} {...rest}>
        <StreamedText text={props.text} streaming={props.streaming} />
        <Show when={props.actions !== false}>
          <div
            data-slot="chat-message-actions"
            class={cn(
              "flex items-center gap-0.5 transition-opacity duration-quick ease-ash",
              props.streaming ? "pointer-events-none opacity-0" : "opacity-0 group-hover/message:opacity-100 focus-within:opacity-100",
            )}
            inert={props.streaming}
          >
            <Show when={props.actions} fallback={<DefaultActions text={props.text} labels={props.labels} />}>
              {props.actions}
            </Show>
            <Show when={props.at}>{(at) => <Ago at={at()} />}</Show>
          </div>
        </Show>
      </div>
    </Show>
  );
}

/** Lines of a reply. A line mounts once and then only grows; it animates in only while streaming. */
function StreamedText(props: { text: string; streaming?: boolean }) {
  const lines = createMemo(() => props.text.split("\n").filter((l) => l.trim() !== ""));
  return (
    <div class="flex flex-col gap-3">
      <For each={lines()} keyed={false}>
        {(line) => <Line text={line()} animate={untrack(() => !!props.streaming)} />}
      </For>
    </div>
  );
}

function Line(props: { text: string; animate: boolean }) {
  let el!: HTMLParagraphElement;
  const animate = untrack(() => props.animate);
  onSettled(() => {
    if (!animate || reducedMotion()) return;
    // Per line, not per word: a word arrives as a fragment, and blurring the fragment and then
    // swapping in the whole word reads as a stutter.
    el.animate(
      [
        { opacity: 0, filter: "blur(5px)", translate: "0 4px" },
        { opacity: 1, filter: "blur(0px)", translate: "0 0" },
      ],
      { duration: 420, easing: EASE },
    );
  });
  return (
    <p ref={el} class="text-ui break-words whitespace-pre-wrap text-foreground">
      {props.text}
    </p>
  );
}

/** A small icon button for a message's action row. */
export function ChatMessageAction(props: JSX.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  const rest = omit(props, "label", "class", "children");
  return (
    <WithTooltip
      type="button"
      tip={props.label}
      aria-label={props.label}
      class={cn(
        "inline-flex size-7 items-center justify-center rounded-control-md text-muted-foreground transition-colors duration-instant outline-none hover:bg-secondary hover:text-foreground focus-key:focus-border disabled:pointer-events-none disabled:opacity-64 [&_svg]:size-3.5",
        props.class,
      )}
      {...rest}
    >
      {props.children}
    </WithTooltip>
  );
}

function DefaultActions(props: { text: string; labels?: ChatMessageLabels }) {
  const labels = useLabels("chatMessage", () => props.labels);
  const [copied, setCopied] = createSignal(false);
  const [speaking, setSpeaking] = createSignal(false);
  let timer: number | undefined;
  onCleanup(() => {
    clearTimeout(timer);
    // Speech outlives the component, so stop it rather than leave it talking over the next screen.
    if (untrack(speaking)) globalThis.speechSynthesis?.cancel();
  });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(props.text);
      setCopied(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard refused (insecure origin, denied permission): leave the icon as it is.
    }
  };

  const toggleSpeech = () => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    if (speaking()) {
      setSpeaking(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(props.text);
    u.onend = u.onerror = () => setSpeaking(false);
    synth.speak(u);
    setSpeaking(true);
  };

  return (
    <>
      <ChatMessageAction label={copied() ? labels().copied : labels().copy} onClick={copy}>
        <Show when={copied()} fallback={<CopyIcon />}>
          <CheckIcon />
        </Show>
      </ChatMessageAction>
      <ChatMessageAction
        label={speaking() ? labels().stopReading : labels().readAloud}
        onClick={toggleSpeech}
      >
        <Show when={speaking()} fallback={<Volume2Icon />}>
          <VolumeXIcon />
        </Show>
      </ChatMessageAction>
    </>
  );
}

/** A relative time, rendered after hydration so the server's clock can't disagree with the reader's. */
function Ago(props: { at: Date | number }) {
  const locale = useFormatLocale();
  const [now, setNow] = createSignal<number | undefined>();
  onSettled(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  });
  const ms = () => (typeof props.at === "number" ? props.at : props.at.getTime());
  return (
    <Show when={now()}>
      {(n) => (
        <time datetime={new Date(ms()).toISOString()} class="ms-1 text-ui-xs text-muted-foreground">
          {relative(ms(), n(), locale())}
        </time>
      )}
    </Show>
  );
}

function relative(at: number, now: number, locale: string) {
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const s = Math.round((at - now) / 1000);
  if (Math.abs(s) < 45) return rtf.format(0, "second");
  const m = Math.round(s / 60);
  if (Math.abs(m) < 60) return rtf.format(m, "minute");
  const h = Math.round(m / 60);
  if (Math.abs(h) < 24) return rtf.format(h, "hour");
  return rtf.format(Math.round(h / 24), "day");
}
