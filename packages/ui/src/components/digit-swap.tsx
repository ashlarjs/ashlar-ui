import type { JSX } from "@solidjs/web";
import { For, Show, createEffect, createMemo, omit, onSettled, untrack } from "solid-js";
import { animate } from "motion";
import { DURATION, EASE_OUT, reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";

/*
 * Fixed-slot digits and glyphs that roll when they change. Unchanged characters stay put; digits sit
 * in 1ch slots so nothing jitters, and slots are keyed from the right so a number that gains a digit
 * keeps its ones column in place.
 *
 *   <DigitSwap value={price()} suffixLength={3} suffixClass="text-muted-foreground" />
 *
 * Under reduced motion glyphs cross-fade in place.
 */

export type DigitSwapDirection = "up" | "down" | "auto";

export type DigitSwapProps = Omit<JSX.HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** A number or a pre-formatted string ("$1,204", "•••• 4242"). Each character gets its own slot. */
  value: string | number;
  /** Where new glyphs enter from: "up" rolls them up from below, "down" drops them from above, "auto" follows the value. */
  direction?: DigitSwapDirection;
  /** Milliseconds per glyph roll. Default the calm motion token (320). */
  duration?: number;
  /** Milliseconds between neighbouring glyphs. Default 20. */
  stagger?: number;
  /** Which end the stagger starts from. "end" ripples right to left, like an odometer. */
  staggerFrom?: "start" | "end";
  /** Change to replay every glyph even when the characters are the same (e.g. on reveal). */
  animationKey?: string | number;
  /** Number of trailing characters that get `suffixClass` (units, cents, "/mo"). */
  suffixLength?: number;
  glyphClass?: string;
  suffixClass?: string;
};

const numeric = (text: string) => {
  const n = Number.parseFloat(text.replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : null;
};

export function DigitSwap(props: DigitSwapProps) {
  const rest = omit(props, "value", "direction", "duration", "stagger", "staggerFrom", "animationKey", "suffixLength", "glyphClass", "suffixClass", "class");
  const text = createMemo(() => String(props.value));
  const chars = createMemo(() => Array.from(text()));
  // Slot keys count from the right ("0" is the last character).
  const slots = createMemo(() => chars().map((_, i) => String(chars().length - 1 - i)));
  let dir: "up" | "down" = "up";
  let lastText = untrack(text);
  let mounted = false;
  onSettled(() => void (mounted = true));

  const direction = createMemo(() => {
    const t = text();
    const before = numeric(lastText);
    const after = numeric(t);
    if (t !== lastText) dir = before != null && after != null && after < before ? "down" : "up";
    lastText = t;
    return props.direction && props.direction !== "auto" ? props.direction : dir;
  });

  const Slot = (p: { fromEnd: number }) => {
    const index = () => chars().length - 1 - p.fromEnd;
    const char = () => chars()[index()] ?? "";
    let layer!: HTMLSpanElement;

    const glyph = (c: string) => {
      const el = document.createElement("span");
      el.className = cn("absolute inset-0 text-center will-change-[transform,opacity]", props.glyphClass);
      el.textContent = c;
      return el;
    };

    createEffect(
      () => [char(), props.animationKey] as const,
      ([c]) => {
        if (!layer?.isConnected || c === " ") return;
        const old = layer.lastElementChild as HTMLElement | null;
        if (old && old.textContent === c && !mounted) return;
        const next = glyph(c);
        layer.append(next);
        if (!mounted) return;
        const reduce = reducedMotion();
        const d = direction();
        const duration = (untrack(() => props.duration) ?? DURATION.calm * 1000) / 1000;
        const order = untrack(() => props.staggerFrom) === "end" ? p.fromEnd : index();
        const delay = reduce ? 0 : (order * (untrack(() => props.stagger) ?? 20)) / 1000;
        const shift = reduce ? "0%" : d === "up" ? "60%" : "-60%";
        const opts = { duration: reduce ? DURATION.quick : duration, ease: EASE_OUT, delay };
        animate(next, { opacity: [0, 1], y: [shift, "0%"], filter: reduce ? undefined : ["blur(2px)", "blur(0px)"] }, opts);
        if (old) {
          // Exits run a step faster than entrances.
          const away = reduce ? "0%" : d === "up" ? "-60%" : "60%";
          animate(old, { opacity: 0, y: away }, { ...opts, duration: opts.duration * 0.7, ease: [0.4, 0, 1, 1] }).then(() => old.remove());
        }
      },
    );

    return (
      <Show when={char() !== " "} fallback={<span class="inline-block w-[0.3em]" />}>
        <span
          data-slot="digit-swap-glyph"
          class={cn(
            "relative inline-block [clip-path:inset(-0.05em_-0.1em)]",
            /\d/.test(char()) && "w-[1ch] text-center",
            index() >= chars().length - Math.max(0, props.suffixLength ?? 0) && props.suffixClass,
          )}
        >
          <span class="invisible">{char()}</span>
          <span ref={layer} />
        </span>
      </Show>
    );
  };

  return (
    <span
      data-slot="digit-swap"
      data-direction={direction()}
      class={cn("inline-flex items-baseline whitespace-nowrap tabular-nums", props.class)}
      {...rest}
    >
      <span class="sr-only">{text()}</span>
      <span aria-hidden="true" class="inline-flex items-baseline">
        <For each={slots()}>{(key) => <Slot fromEnd={Number(key)} />}</For>
      </span>
    </span>
  );
}
