import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, omit, onSettled, untrack } from "solid-js";
import { animate } from "motion";
import { reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";
import { useFormatLocale } from "./locale-provider";

/*
 * A number that counts to its value, formatted on every frame. Ghost copies of the start and end
 * values hold the width, so nothing around it shifts while it counts.
 *
 *   <AnimatedNumber value={1842} />
 *   <AnimatedNumber value={29.5} format={{ style: "currency", currency: "USD" }} />
 *
 * Under reduced motion it jumps to the value.
 */

export type AnimatedNumberProps = Omit<JSX.HTMLAttributes<HTMLSpanElement>, "children"> & {
  value: number;
  /** Where the count starts on first reveal. Default 0. */
  from?: number;
  /** Locale for Intl.NumberFormat. Defaults to the LocaleProvider's, else en-US until mounted, then the browser's. */
  locale?: string;
  /** Intl.NumberFormat options: currency, percent, compact, fraction digits… */
  format?: Intl.NumberFormatOptions;
  /** Wait until the number scrolls into view before counting. Default true. */
  startOnView?: boolean;
  /** Spring settings. The default 380/42/0.7 is slightly overdamped: it glides in without overshooting. */
  stiffness?: number;
  damping?: number;
  mass?: number;
};

/** Fraction digits the formatted target shows ("1,842" → 0, "$29.50" → 2). */
const fractionDigits = (f: Intl.NumberFormat, value: number) => f.formatToParts(value).find((p) => p.type === "fraction")?.value.length ?? 0;

export function AnimatedNumber(props: AnimatedNumberProps) {
  const rest = omit(props, "value", "from", "locale", "format", "startOnView", "stiffness", "damping", "mass", "class");
  const locale = useFormatLocale(() => props.locale);
  const formatter = createMemo(() => new Intl.NumberFormat(locale(), props.format));
  // In-between frames use the target's fraction digits, so a count to 1,842 never flashes
  // "1,234.567" and the width only changes when a whole digit is gained or lost.
  const frameFormatter = createMemo(() => {
    const o = props.format ?? {};
    if (o.maximumSignificantDigits != null || o.minimumSignificantDigits != null) return formatter();
    const digits = fractionDigits(formatter(), props.value);
    return new Intl.NumberFormat(locale(), { ...o, minimumFractionDigits: digits, maximumFractionDigits: digits });
  });

  const initial = untrack(() => props.from ?? 0);
  const [start, setStart] = createSignal(initial);
  const [current, setCurrent] = createSignal(initial);
  const [inView, setInView] = createSignal(untrack(() => props.startOnView === false));
  let last: number | null = null;
  let root!: HTMLSpanElement;

  onSettled(() => {
    if (inView() || typeof IntersectionObserver === "undefined") return void setInView(true);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        setInView(true);
      },
      { threshold: 0.5 },
    );
    io.observe(root);
    return () => io.disconnect();
  });

  createEffect(
    () => (inView() ? props.value : null),
    (value) => {
      if (value === null || value === last) return;
      const from = untrack(current);
      setStart(last ?? initial);
      last = value;
      if (reducedMotion()) return void setCurrent(value);
      const controls = animate(from, value, {
        type: "spring",
        stiffness: untrack(() => props.stiffness) ?? 380,
        damping: untrack(() => props.damping) ?? 42,
        mass: untrack(() => props.mass) ?? 0.7,
        restDelta: 0.001,
        onUpdate: setCurrent,
      });
      return () => controls.stop();
    },
  );

  return (
    <span ref={root} data-slot="animated-number" class={cn("inline-grid whitespace-nowrap tabular-nums", props.class)} {...rest}>
      <span class="sr-only">{formatter().format(props.value)}</span>
      {/* Ghosts in the same cell hold the wider of the start and end widths. */}
      <span aria-hidden="true" class="invisible col-start-1 row-start-1">
        {frameFormatter().format(start())}
      </span>
      <span aria-hidden="true" class="invisible col-start-1 row-start-1">
        {formatter().format(props.value)}
      </span>
      <span aria-hidden="true" class="col-start-1 row-start-1">
        {frameFormatter().format(current())}
      </span>
    </span>
  );
}
