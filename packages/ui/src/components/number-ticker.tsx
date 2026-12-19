import type { JSX } from "@solidjs/web";
import { For, Show, createEffect, createMemo, createSignal, omit, onCleanup, onSettled, untrack } from "solid-js";
import { DURATION, reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";
import { useFormatLocale } from "./locale-provider";

/*
 * An odometer: every digit is a small column that rolls to its new value, up when the number grows
 * and down when it shrinks, rippling from the right. On first view it counts in from zero.
 * Formatting comes from Intl.NumberFormat, so currency signs, separators and percent signs stay put
 * while only the digits move.
 *
 *   <NumberTicker value={48240} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />
 *
 * Under reduced motion the digits change in place.
 */

export type NumberTickerProps = Omit<JSX.HTMLAttributes<HTMLSpanElement>, "children"> & {
  value: number;
  /** Locale for Intl.NumberFormat. Defaults to the LocaleProvider's, else en-US until mounted, then the browser's. */
  locale?: string;
  /** Intl.NumberFormat options: currency, percent, compact, fraction digits… */
  format?: Intl.NumberFormatOptions;
  /** Wait until the number scrolls into view before rolling in from zero. Default true. */
  startOnView?: boolean;
  /** Milliseconds before the first count-in. */
  delay?: number;
  /** Milliseconds for one roll. Default the slow motion token (420). */
  duration?: number;
  /** Milliseconds between neighbouring digits, rippling from the right. Default 45. */
  stagger?: number;
  digitClass?: string;
};

type Part = { key: string; digit: number } | { key: string; char: string };

/** "$48,240" → parts keyed from the right, so the ones column keeps its identity when the number grows. */
function split(text: string): Part[] {
  const chars = Array.from(text);
  const parts: Part[] = [];
  let d = 0;
  let s = 0;
  for (let i = chars.length - 1; i >= 0; i--) {
    const c = chars[i]!;
    if (c >= "0" && c <= "9") parts.unshift({ key: `d${d++}`, digit: c.charCodeAt(0) - 48 });
    else parts.unshift({ key: `s${s++}`, char: c });
  }
  return parts;
}

const mod10 = (n: number) => ((n % 10) + 10) % 10;
/** The same curve as ease-ash, close enough for a per-frame roll. */
const ease = (t: number) => 1 - Math.pow(1 - t, 4);
/** The stack holds 0–9 plus a trailing 0, so 9 → 0 rolls on without a jump. */
const place = (el: HTMLElement, pos: number) => (el.style.transform = `translateY(${(-mod10(pos) / 11) * 100}%)`);
const CELLS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

type Roll = { pos: number; from: number; to: number };

export function NumberTicker(props: NumberTickerProps) {
  const rest = omit(props, "value", "locale", "format", "startOnView", "delay", "duration", "stagger", "digitClass", "class");
  // NaN or ∞ (no data yet, a division by zero) shows a dash instead of the raw word.
  const locale = useFormatLocale(() => props.locale);
  const text = createMemo(() => (Number.isFinite(props.value) ? new Intl.NumberFormat(locale(), props.format).format(props.value) : "–"));
  const parts = createMemo(() => split(text()));
  const byKey = createMemo(() => new Map(parts().map((p) => [p.key, p])));
  // Keys are strings, so <For> keeps each column's element while its key lives.
  const keys = createMemo(() => parts().map((p) => p.key));

  const rolls = new Map<string, Roll>();
  const stacks = new Map<string, HTMLElement>();
  let previous = 0;
  let up = true;
  let mounted = false;
  let root!: HTMLSpanElement;
  const [started, setStarted] = createSignal(false);

  onSettled(() => {
    mounted = true;
    if (props.startOnView === false || typeof IntersectionObserver === "undefined") {
      setStarted(true);
      return;
    }
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(() => setStarted(true), props.delay ?? 0);
      },
      { threshold: 0.3 },
    );
    io.observe(root);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  });

  createEffect(
    () => [parts(), started()] as const,
    ([parts, started]) => {
      if (!started) return;
      const value = untrack(() => props.value);
      // The same value again (a format change) keeps the last direction.
      if (value !== previous) up = value > previous;
      previous = value;
      const reduce = reducedMotion();
      const live = new Set<string>();
      const order: Roll[] = [];
      for (const p of parts) {
        if (!("digit" in p)) continue;
        live.add(p.key);
        const r = rolls.get(p.key) ?? { pos: 0, from: 0, to: 0 };
        r.from = r.pos;
        r.to = r.pos + (up ? mod10(p.digit - r.pos) : -mod10(r.pos - p.digit));
        if (reduce) r.pos = r.from = r.to;
        rolls.set(p.key, r);
        order.push(r);
      }
      for (const k of rolls.keys()) if (!live.has(k)) rolls.delete(k);
      const apply = () => {
        for (const [k, r] of rolls) {
          const el = stacks.get(k);
          if (el) place(el, r.pos);
        }
      };
      if (reduce) return void apply();

      const duration = untrack(() => props.duration) ?? DURATION.slow * 1000;
      const step = untrack(() => props.stagger) ?? 45;
      // order is left to right; the ripple starts at the ones column.
      const delays = new Map(order.map((r, i) => [r, (order.length - 1 - i) * step]));
      let raf = 0;
      const t0 = performance.now();
      const tick = (now: number) => {
        let running = false;
        for (const r of rolls.values()) {
          const t = Math.min(1, Math.max(0, (now - t0 - (delays.get(r) ?? 0)) / duration));
          r.pos = r.from + (r.to - r.from) * ease(t);
          if (t < 1) running = true;
        }
        apply();
        if (running) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    },
  );

  const Column = (p: { key: string }) => {
    let stack: HTMLSpanElement | undefined;
    onCleanup(() => stack && stacks.get(p.key) === stack && stacks.delete(p.key));
    return (
      <span
        data-slot="number-ticker-digit"
        class={cn(
          "inline-block h-[1.15em] overflow-hidden [mask-image:linear-gradient(transparent,black_14%,black_86%,transparent)]",
          props.digitClass,
        )}
        ref={(el: HTMLSpanElement) => {
          // A column that shows up later (9,999 → 10,000) drops in.
          if (mounted && !reducedMotion())
            el.animate([{ opacity: 0, transform: "translateY(-35%)" }, { opacity: 1, transform: "none" }], {
              duration: DURATION.slow * 1000,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            });
        }}
      >
        <span
          class="flex flex-col will-change-transform"
          ref={(el: HTMLSpanElement) => {
            stack = el;
            stacks.set(p.key, el);
            place(el, rolls.get(p.key)?.pos ?? 0);
          }}
        >
          <For each={CELLS}>{(n) => <span class="block h-[1.15em] text-center">{n}</span>}</For>
        </span>
      </span>
    );
  };

  return (
    <span
      ref={root}
      data-slot="number-ticker"
      aria-live="polite"
      class={cn("relative inline-flex leading-[1.15em] whitespace-nowrap tabular-nums", props.class)}
      {...rest}
    >
      <span class="sr-only">{text()}</span>
      <span aria-hidden="true" class="inline-flex h-[1.15em] items-start">
        <For each={keys()}>
          {(key) => (
            <Show when={key.startsWith("d")} fallback={<span class="block h-[1.15em] whitespace-pre">{(byKey().get(key) as { char?: string })?.char}</span>}>
              <Column key={key} />
            </Show>
          )}
        </For>
      </span>
    </span>
  );
}
