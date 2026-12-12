import { omit } from "solid-js";
import { Button, type ButtonProps } from "./button";
import { useSmoothScroll, type ScrollTarget } from "./smooth-scroll";

/*
 * A button that eases to a target through the nearest SmoothScroll, or with native smooth scrolling
 * when there is none. It jumps under reduced motion.
 *
 *   <ScrollTo to="#pricing" offset={-64} focusTarget>See pricing</ScrollTo>
 */

export type ScrollToProps = ButtonProps & {
  /** Where to go: a px offset, a CSS selector or an element. */
  to: ScrollTarget;
  /** Extra px from the target, e.g. -64 to clear a sticky header. */
  offset?: number;
  /** Ease duration in seconds (eased path only). */
  duration?: number;
  /** Move keyboard focus to the target after scrolling (selector or element targets). */
  focusTarget?: boolean;
};

export function ScrollTo(props: ScrollToProps) {
  const rest = omit(props, "to", "offset", "duration", "focusTarget", "onClick");
  const scroll = useSmoothScroll();
  const onClick = (event: MouseEvent & { currentTarget: HTMLButtonElement; target: Element }) => {
    if (typeof props.onClick === "function") (props.onClick as (e: MouseEvent) => void)(event);
    if (event.defaultPrevented) return;
    scroll.scrollTo(props.to, { offset: props.offset, duration: props.duration });
    if (!props.focusTarget || typeof props.to === "number") return;
    const root: ParentNode = scroll.container() ?? document;
    const el = typeof props.to === "string" ? root.querySelector<HTMLElement>(props.to) : props.to;
    if (!el) return;
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  };
  return <Button data-slot="scroll-to" variant="secondary" onClick={onClick} {...rest} />;
}
