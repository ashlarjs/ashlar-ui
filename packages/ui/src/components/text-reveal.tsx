import type { JSX } from "@solidjs/web";
import { For, Show, createMemo, omit, onSettled } from "solid-js";
import { dynamic } from "@solidjs/web";
import { animate, stagger as staggerDelay } from "motion";
import { DURATION, EASE_OUT, reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";

/*
 * Text that arrives a piece at a time, each word (or letter) fading in out of a soft blur while it
 * rises a little. Screen readers get the whole text at once; the moving pieces are hidden from them.
 *
 *   <TextReveal as="h2" text="Ship the work, not the setup" />
 *   <TextReveal text={["Line one", "Line two"]} split="char" trigger="view" />
 *
 * Under reduced motion the pieces only fade in, quickly.
 */

export type TextRevealTag = "span" | "p" | "div" | "h1" | "h2" | "h3" | "h4" | "blockquote";

export type TextRevealProps = Omit<JSX.HTMLAttributes<HTMLElement>, "children"> & {
  /** The text. An array renders one line per entry. */
  text: string | string[];
  as?: TextRevealTag;
  /** A word at a time or a letter at a time. Default "word". */
  split?: "word" | "char";
  /** "mount" plays at once; "view" waits until the text scrolls into view. Default "mount". */
  trigger?: "mount" | "view";
  /** With trigger="view": play only the first time; otherwise again each time it enters. Default true. */
  once?: boolean;
  /** Milliseconds between pieces. Default 60 for words, 25 for letters. */
  stagger?: number;
  /** Milliseconds before the first piece. */
  delay?: number;
  /** Milliseconds each piece takes. Default the slow motion token (420). */
  duration?: number;
  /** Starting blur in px. Default 8. */
  blur?: number;
  /** Starting offset below, in em. Default 0.35. */
  rise?: number;
};

/** Letters as people see them: an emoji family or a syllable with its marks stays one piece. */
const segmenter = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
const graphemes = (s: string) => (segmenter ? Array.from(segmenter.segment(s), (x) => x.segment) : Array.from(s));

/** Splits a line into words that keep their trailing whitespace. */
const tokenize = (line: string) =>
  (line.match(/\S+\s*|\s+/g) ?? []).map((chunk) => {
    const word = chunk.trimEnd();
    return { word, space: chunk.slice(word.length) };
  });

export function TextReveal(props: TextRevealProps) {
  const rest = omit(props, "text", "as", "split", "trigger", "once", "stagger", "delay", "duration", "blur", "rise", "class", "ref", "aria-label");
  const lines = createMemo(() => (Array.isArray(props.text) ? props.text : [props.text]));
  const Tag = dynamic(() => props.as ?? "span");
  let root!: HTMLElement;

  const units = () => Array.from(root.querySelectorAll<HTMLElement>("[data-slot=text-reveal-unit]"));
  const hide = () => {
    for (const el of units()) el.style.opacity = "0";
  };
  const play = () => {
    const els = units();
    if (!els.length) return;
    const reduce = reducedMotion();
    const step = (props.stagger ?? (props.split === "char" ? 25 : 60)) / 1000;
    const delay = staggerDelay(reduce ? step / 2 : step, { startDelay: (props.delay ?? 0) / 1000 });
    if (reduce) {
      animate(els, { opacity: [0, 1] }, { duration: DURATION.quick, ease: EASE_OUT, delay });
      return;
    }
    const blur = props.blur ?? 8;
    animate(
      els,
      { opacity: [0, 1], y: [`${props.rise ?? 0.35}em`, "0em"], filter: [`blur(${blur}px)`, "blur(0px)"] },
      { duration: (props.duration ?? DURATION.slow * 1000) / 1000, ease: EASE_OUT, delay },
    );
  };

  onSettled(() => {
    if (props.trigger !== "view" || typeof IntersectionObserver === "undefined") {
      play();
      return;
    }
    const once = props.once ?? true;
    // From the first visible pixel: a paragraph taller than the screen would never reach a larger share.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            play();
            if (once) io.disconnect();
          } else if (!once) hide();
        }
      },
      { threshold: 0 },
    );
    io.observe(root);
    return () => io.disconnect();
  });

  const Unit = (p: { children: string }) => (
    <span data-slot="text-reveal-unit" class="inline-block opacity-0 will-change-[transform,filter,opacity]">
      {p.children}
    </span>
  );

  return (
    <Tag
      ref={(el: HTMLElement) => {
        root = el;
        if (typeof props.ref === "function") (props.ref as (el: HTMLElement) => void)(el);
      }}
      data-slot="text-reveal"
      class={cn((props.as ?? "span") === "span" ? "inline-block" : "block", props.class)}
      aria-label={props["aria-label"] ?? lines().join(" ")}
      {...rest}
    >
      <For each={lines()}>
        {(line) => (
          <span aria-hidden="true" class="block">
            <For each={tokenize(line)}>
              {(t) => (
                <>
                  <Show when={t.word}>
                    <Show
                      when={props.split === "char"}
                      fallback={<Unit>{t.word}</Unit>}
                    >
                      {/* A word's letters stay together, so lines only wrap between words. */}
                      <span class="inline-block whitespace-nowrap">
                        <For each={graphemes(t.word)}>{(ch) => <Unit>{ch}</Unit>}</For>
                      </span>
                    </Show>
                  </Show>
                  {t.space}
                </>
              )}
            </For>
          </span>
        )}
      </For>
    </Tag>
  );
}
