import type { JSX } from "@solidjs/web";
import { For, Show, createSignal, omit, onCleanup, onSettled } from "solid-js";
import { reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";

/*
 * Text that types itself out behind a caret. Give it several lines and it types one, holds it,
 * erases it and types the next. The box is sized by the longest line from the start, so the
 * layout never shifts while letters arrive.
 *
 *   <TextType text={["Track every deploy.", "Catch every regression."]} />
 *
 * Screen readers get the text at once (all lines, joined), not the typing. Under reduced motion
 * the first line shows in full, with no caret blink.
 */

export type TextTypeProps = Omit<JSX.HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** One line, or several to type in turn. */
  text: string | string[];
  /** Milliseconds per letter typed. Default 45. */
  speed?: number;
  /** Milliseconds per letter erased. Default 22. */
  deleteSpeed?: number;
  /** How long a finished line stays before it is erased, in ms. Default 1800. */
  hold?: number;
  /** Start over after the last line. Default true with several lines. */
  loop?: boolean;
  /** Wait before the first letter, in ms. Default 0. Typing also waits for the page to go idle, so
   * hydration or a shader warming up can't freeze the first letters. */
  delay?: number;
  /** How many letters' time to hold after `. , ! ? ; :`. Default 4, which reads like prose; use 1 for
   * commands and URLs, where those marks are not pauses. */
  punctuationPause?: number;
  /** `view` waits until the text scrolls into view. Default "mount". */
  trigger?: "mount" | "view";
  /** Show the caret. Default true. */
  caret?: boolean;
  /** What screen readers hear. Default: the lines joined. */
  srText?: string;
  /** Called when the last line is typed (never, while looping). */
  onDone?: () => void;
};

/** Letters as people see them, so an emoji or an accented syllable types as one. */
const graphemes = (text: string) => {
  const Seg = (Intl as unknown as { Segmenter?: new (l?: string, o?: { granularity: string }) => { segment: (t: string) => Iterable<{ segment: string }> } }).Segmenter;
  return Seg ? Array.from(new Seg(undefined, { granularity: "grapheme" }).segment(text), (s) => s.segment) : Array.from(text);
};

export function TextType(props: TextTypeProps) {
  const rest = omit(props, "text", "speed", "deleteSpeed", "hold", "loop", "delay", "punctuationPause", "trigger", "caret", "srText", "onDone", "class");
  const lines = () => (Array.isArray(props.text) ? props.text : [props.text]);
  const [shown, setShown] = createSignal("", { ownedWrite: true });
  const [typing, setTyping] = createSignal(false, { ownedWrite: true });
  let root!: HTMLSpanElement;
  let caretEl: HTMLSpanElement | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let frame: number | undefined;
  let idle: number | undefined;
  let blink: Animation | undefined;
  onCleanup(() => {
    clearTimeout(timer);
    if (frame !== undefined) cancelAnimationFrame(frame);
    if (idle !== undefined) cancelIdleCallback(idle);
    blink?.cancel();
  });

  /** The caret holds solid while letters move, and blinks only at rest, like a real cursor. */
  const setBusy = (busy: boolean) => {
    setTyping(busy);
    if (!blink) return;
    if (busy) {
      blink.pause();
      blink.currentTime = 0;
    } else blink.play();
  };

  const run = () => {
    const all = lines();
    if (reducedMotion()) {
      setShown(all[0] ?? "");
      props.onDone?.();
      return;
    }
    const loop = props.loop ?? all.length > 1;
    let line = 0;
    let parts = graphemes(all[0] ?? "");
    let at = 0;
    const later = (fn: () => void, ms: number) => (timer = setTimeout(fn, ms));
    /* Typing runs on a clock, drawn on animation frames: each frame shows every letter that is due by
     * then. Letters land on frames instead of drifting between them, and a slow or dropped frame
     * can't stretch the line out. It catches up on the next one. */
    const type = () => {
      setBusy(true);
      const speed = props.speed ?? 45;
      const pause = props.punctuationPause ?? 4;
      // due[i]: ms after the start when letter i appears. A beat longer after punctuation reads as natural typing.
      const due: number[] = [];
      for (let i = 0, t = 0; i < parts.length; i++) {
        due.push(t);
        t += speed * (/[.,!?;:]/.test(parts[i]) ? pause : 1);
      }
      let from: number | undefined;
      const tick = (now: number) => {
        from ??= now;
        let n = at;
        while (n < parts.length && due[n] <= now - from) n++;
        if (n !== at) setShown(parts.slice(0, (at = n)).join(""));
        if (at < parts.length) return void (frame = requestAnimationFrame(tick));
        setBusy(false);
        if (line === all.length - 1 && !loop) return props.onDone?.();
        later(erase, props.hold ?? 1800);
      };
      frame = requestAnimationFrame(tick);
    };
    const erase = () => {
      setBusy(true);
      if (at > 0) {
        at--;
        setShown(parts.slice(0, at).join(""));
        return later(erase, props.deleteSpeed ?? 22);
      }
      line = (line + 1) % all.length;
      parts = graphemes(all[line]);
      later(type, 320);
    };
    const start = () => {
      if (typeof requestIdleCallback === "undefined") return type();
      idle = requestIdleCallback(type, { timeout: 1500 });
    };
    timer = setTimeout(start, props.delay ?? 0);
  };

  onSettled(() => {
    if (caretEl && !reducedMotion())
      blink = caretEl.animate([{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 0.5 }, { opacity: 0 }], { duration: 1060, iterations: Infinity });
    if (props.trigger !== "view" || typeof IntersectionObserver === "undefined") return run();
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        run();
      }
    });
    io.observe(root);
    return () => io.disconnect();
  });

  return (
    <span ref={root} data-slot="text-type" class={cn("relative inline-grid align-bottom", props.class)} {...rest}>
      <span class="sr-only">{props.srText ?? lines().join(" ")}</span>
      {/* Every line sits invisibly in the same cell, so the box is the size of the longest. */}
      <For each={lines()}>
        {(line) => (
          <span aria-hidden="true" class="invisible col-start-1 row-start-1 whitespace-pre-wrap">
            {line}
            <span class="inline-block w-[0.08em]" />
          </span>
        )}
      </For>
      <span aria-hidden="true" data-slot="text-type-visible" class="col-start-1 row-start-1 whitespace-pre-wrap">
        {shown()}
        <Show when={props.caret !== false}>
          <span
            ref={(el) => (caretEl = el)}
            data-slot="text-type-caret"
            data-typing={typing() ? "" : undefined}
            class="relative -bottom-[0.1em] ms-[0.04em] inline-block h-[1em] w-[0.08em] rounded-full bg-current"
          />
        </Show>
      </span>
    </span>
  );
}
