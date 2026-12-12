import type { JSX } from "@solidjs/web";
import { Show, createContext, createSignal, omit, onSettled, useContext, type Accessor } from "solid-js";
import Lenis from "lenis";
import { reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";
import { ScrollArea, type ScrollAreaProps } from "./scroll-area";

/*
 * Eased wheel scrolling for the page or for one container, plus scroll state (offset, progress,
 * velocity) for scroll-driven components. Under reduced motion it falls back to native scrolling
 * and still reports its state.
 *
 *   <SmoothScroll root>…the page…</SmoothScroll>
 *   <SmoothScroll class="h-96">…a contained scroller…</SmoothScroll>
 */

/** Exponential ease-out: quick to respond, long soft tail. */
const easeScroll = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

export type ScrollTarget = number | string | HTMLElement;
export type SmoothScrollToOptions = {
  /** Extra px added to the resolved position (negative to clear a sticky header). */
  offset?: number;
  /** Ease duration in seconds (eased path only). */
  duration?: number;
  /** Jump without animating. */
  immediate?: boolean;
};

export type SmoothScrollApi = {
  /** The smooth-scroll instance, or null on the native / reduced-motion path. */
  lenis: Accessor<Lenis | null>;
  /** Whether scrolling is currently eased. */
  smooth: Accessor<boolean>;
  /** The scroll container, or undefined when it drives the window. */
  container: Accessor<HTMLElement | undefined>;
  /** Current scroll offset in px. */
  offset: Accessor<number>;
  /** Scroll position from 0 (start) to 1 (end). */
  progress: Accessor<number>;
  /** Signed scroll velocity in px per frame. */
  velocity: Accessor<number>;
  /** Scroll to a px offset, a selector or an element. Jumps under reduced motion. */
  scrollTo: (target: ScrollTarget, options?: SmoothScrollToOptions) => void;
};

const SmoothScrollContext = createContext<SmoothScrollApi | null>(null);

type Orientation = "vertical" | "horizontal";
type Source = Window | HTMLElement;

function readScroll(source: Source, orientation: Orientation) {
  const horizontal = orientation === "horizontal";
  if (source instanceof Window) {
    const doc = document.documentElement;
    const pos = horizontal ? window.scrollX : window.scrollY;
    const max = horizontal ? doc.scrollWidth - window.innerWidth : doc.scrollHeight - window.innerHeight;
    return { pos, max: Math.max(0, max) };
  }
  const pos = horizontal ? source.scrollLeft : source.scrollTop;
  const max = horizontal ? source.scrollWidth - source.clientWidth : source.scrollHeight - source.clientHeight;
  return { pos, max: Math.max(0, max) };
}

function resolvePosition(target: ScrollTarget, source: Source, orientation: Orientation, offset = 0) {
  const horizontal = orientation === "horizontal";
  const current = readScroll(source, orientation).pos;
  if (typeof target === "number") return target + offset;
  const el = typeof target === "string" ? (source instanceof Window ? document : source).querySelector(target) : target;
  if (!(el instanceof Element)) return current;
  const rect = el.getBoundingClientRect();
  if (source instanceof Window) return (horizontal ? rect.left : rect.top) + current + offset;
  const box = source.getBoundingClientRect();
  return (horizontal ? rect.left - box.left : rect.top - box.top) + current + offset;
}

function nativeScrollTo(source: Source, orientation: Orientation, position: number, immediate: boolean) {
  const behavior: ScrollBehavior = immediate ? "auto" : "smooth";
  source.scrollTo(orientation === "horizontal" ? { left: position, behavior } : { top: position, behavior });
}

/** Signals for a source's native scroll position. Returns a cleanup. */
function trackNative(source: Source, orientation: Orientation, set: (pos: number, progress: number, velocity: number) => void) {
  let last = readScroll(source, orientation).pos;
  let lastTime = performance.now();
  const update = () => {
    const { pos, max } = readScroll(source, orientation);
    const now = performance.now();
    set(pos, max > 0 ? Math.min(1, Math.max(0, pos / max)) : 0, ((pos - last) / Math.max(1, now - lastTime)) * 16.67);
    last = pos;
    lastTime = now;
  };
  update();
  source.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  return () => {
    source.removeEventListener("scroll", update);
    window.removeEventListener("resize", update);
  };
}

function createScrollState() {
  const [offset, setOffset] = createSignal(0);
  const [progress, setProgress] = createSignal(0);
  const [velocity, setVelocity] = createSignal(0);
  const set = (o: number, p: number, v: number) => {
    setOffset(o);
    setProgress(p);
    setVelocity(v);
  };
  return { offset, progress, velocity, set };
}

export type SmoothScrollProps = Omit<ScrollAreaProps, "orientation" | "viewportRef"> & {
  /** `true` eases the whole page (window). `false` (default) renders its own scroll container: give it a height. */
  root?: boolean;
  /** Smoothing per frame, 0–1. Lower is heavier. Ignored when `duration` is set. Default 0.1. */
  lerp?: number;
  /** Fixed ease duration in seconds for wheel and programmatic scrolls. */
  duration?: number;
  orientation?: Orientation;
  wheelMultiplier?: number;
  /** Ease touch scrolling too. Off by default: native momentum feels right on phones. */
  touch?: boolean;
  /** Class for the inner content element (contained mode only). */
  contentClass?: string;
};

export function SmoothScroll(props: SmoothScrollProps) {
  const rest = omit(props, "root", "lerp", "duration", "orientation", "wheelMultiplier", "touch", "class", "contentClass", "children");
  const orientation = () => props.orientation ?? "vertical";
  const state = createScrollState();
  const [lenis, setLenis] = createSignal<Lenis | null>(null);
  const [wrapper, setWrapper] = createSignal<HTMLDivElement>();
  let content: HTMLDivElement | undefined;

  const source = (): Source | undefined => (props.root ? window : wrapper());

  onSettled(() => {
    const src = source();
    if (!src) return;
    if (reducedMotion()) return trackNative(src, orientation(), state.set);
    const horizontal = orientation() === "horizontal";
    const contained = !props.root;
    const instance: Lenis = new Lenis({
      ...(contained ? { wrapper: wrapper()!, content: content!, eventsTarget: wrapper()! } : {}),
      // A contained instance would otherwise swallow every wheel event over it, even at its ends.
      // At an end, pushing outward, hand the event back so it chains to the page like a native scroller.
      virtualScroll: contained
        ? ({ deltaX, deltaY }) => {
            const delta = horizontal ? deltaX || deltaY : deltaY;
            const { limit, animatedScroll } = instance;
            if (limit <= 0) return false;
            if (delta < 0 && animatedScroll <= 0.5) return false;
            if (delta > 0 && animatedScroll >= limit - 0.5) return false;
            return true;
          }
        : undefined,
      autoRaf: true,
      lerp: props.duration === undefined ? (props.lerp ?? 0.1) : 0,
      duration: props.duration,
      easing: props.duration === undefined ? undefined : easeScroll,
      orientation: orientation(),
      gestureOrientation: horizontal ? "both" : "vertical",
      wheelMultiplier: props.wheelMultiplier ?? 1,
      smoothWheel: true,
      syncTouch: props.touch ?? false,
    });
    const onScroll = (l: Lenis) => state.set(l.scroll, Math.min(1, Math.max(0, l.progress || 0)), l.velocity);
    instance.on("scroll", onScroll);
    onScroll(instance);
    setLenis(instance);
    return () => {
      instance.destroy();
      setLenis(null);
    };
  });

  const scrollTo = (target: ScrollTarget, options: SmoothScrollToOptions = {}) => {
    const l = lenis();
    if (l && !reducedMotion()) {
      l.scrollTo(target, {
        offset: options.offset,
        duration: options.duration,
        lerp: options.duration !== undefined ? 0 : undefined,
        immediate: options.immediate,
        easing: options.duration !== undefined ? easeScroll : undefined,
      });
      return;
    }
    const src = source();
    if (src) nativeScrollTo(src, orientation(), resolvePosition(target, src, orientation(), options.offset), reducedMotion() || !!options.immediate);
  };

  const api: SmoothScrollApi = {
    lenis,
    smooth: () => !!lenis(),
    container: () => (props.root ? undefined : wrapper()),
    offset: state.offset,
    progress: state.progress,
    velocity: state.velocity,
    scrollTo,
  };

  return (
    <SmoothScrollContext value={api}>
      <Show when={!props.root} fallback={props.children}>
        <ScrollArea
          data-slot="smooth-scroll"
          data-smooth={api.smooth() ? "" : undefined}
          orientation={orientation()}
          viewportRef={setWrapper}
          // No overscroll containment: at its ends the wheel or touch chains to the page.
          viewportClass="overscroll-auto [scroll-behavior:auto]"
          class={props.class}
          {...rest}
        >
          <div ref={content} data-slot="smooth-scroll-content" class={cn(orientation() === "horizontal" && "flex w-max", props.contentClass)}>
            {props.children}
          </div>
        </ScrollArea>
      </Show>
    </SmoothScrollContext>
  );
}

/**
 * Scroll state for the nearest <SmoothScroll>. Outside one it follows the window's native scroll,
 * so scroll-driven components still work.
 */
export function useSmoothScroll(): SmoothScrollApi {
  const context = useContext(SmoothScrollContext);
  if (context) return context;
  const state = createScrollState();
  onSettled(() => trackNative(window, "vertical", state.set));
  return {
    lenis: () => null,
    smooth: () => false,
    container: () => undefined,
    offset: state.offset,
    progress: state.progress,
    velocity: state.velocity,
    scrollTo: (target, options = {}) =>
      nativeScrollTo(window, "vertical", resolvePosition(target, window, "vertical", options.offset), reducedMotion() || !!options.immediate),
  };
}

/** The nearest SmoothScroll's container, or undefined (window, or no SmoothScroll). */
export function useSmoothScrollContainer(): Accessor<HTMLElement | undefined> {
  const context = useContext(SmoothScrollContext);
  return () => context?.container();
}
