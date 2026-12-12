import type { JSX } from "@solidjs/web";
import { omit, onSettled } from "solid-js";
import { animate } from "motion";
import { DURATION, EASE_OUT, reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";
import { useSmoothScrollContainer } from "./smooth-scroll";

/*
 * Content that slides in out of a soft blur as it scrolls into view.
 *
 *   <ScrollReveal><Card>…</Card></ScrollReveal>
 *   <ScrollReveal from="left" delay={0.08}>…</ScrollReveal>
 *
 * Under reduced motion it only fades in.
 */

export type ScrollRevealProps = JSX.HTMLAttributes<HTMLDivElement> & {
  /** Direction the content slides in from. Default "bottom". */
  from?: "bottom" | "top" | "left" | "right";
  /** Slide distance in px. Default 24. */
  distance?: number;
  /** Starting blur in px. Default 8. */
  blur?: number;
  /** Delay in seconds, handy for staggering siblings. */
  delay?: number;
  /** Reveal once (default) or every time it enters view again. */
  once?: boolean;
  /** How much of the element must be visible, 0–1. Default 0.3. */
  amount?: number;
  /** Scroll root. Defaults to the nearest contained SmoothScroll, then the viewport. */
  root?: Element;
};

export function ScrollReveal(props: ScrollRevealProps) {
  const rest = omit(props, "from", "distance", "blur", "delay", "once", "amount", "root", "class", "children");
  const container = useSmoothScrollContainer();
  let el!: HTMLDivElement;

  onSettled(() => {
    const reduce = reducedMotion();
    const axis = props.from === "left" || props.from === "right" ? "x" : "y";
    const sign = props.from === "top" || props.from === "left" ? -1 : 1;
    const distance = (props.distance ?? 24) * sign;
    const blur = `blur(${props.blur ?? 8}px)`;
    const delay = props.delay ?? 0;
    const hide = () => {
      el.style.opacity = "0";
      if (!reduce) {
        el.style.transform = axis === "x" ? `translateX(${distance}px)` : `translateY(${distance}px)`;
        el.style.filter = blur;
      }
    };
    const show = () =>
      reduce
        ? animate(el, { opacity: 1 }, { duration: DURATION.standard, delay })
        : animate(el, { opacity: 1, [axis]: [distance, 0], filter: [blur, "blur(0px)"] }, { duration: DURATION.slow, ease: EASE_OUT, delay });
    hide();
    if (typeof IntersectionObserver === "undefined") return void show();
    const once = props.once ?? true;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          el.dataset.revealed = "";
          show();
          if (once) io.disconnect();
        } else if (!once && el.dataset.revealed !== undefined) {
          delete el.dataset.revealed;
          hide();
        }
      },
      { root: props.root ?? container() ?? null, threshold: props.amount ?? 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  });

  return (
    <div ref={el} data-slot="scroll-reveal" class={cn(props.class)} {...rest}>
      {props.children}
    </div>
  );
}
