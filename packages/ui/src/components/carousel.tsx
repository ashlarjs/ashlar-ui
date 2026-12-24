import type { JSX } from "@solidjs/web";
import { For, createContext, createSignal, omit, onSettled, useContext } from "solid-js";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons";
import { cn } from "../lib/utils";
import { reducedMotion } from "../lib/motion";
import { Button, type ButtonProps } from "./button";
import { useLabels } from "./locale-provider";

/*
 * Slides on native scroll snapping: touch, trackpad and wheel scroll as the platform does, arrow
 * keys and the buttons step one slide.
 *
 *   <Carousel>
 *     <CarouselContent>
 *       <CarouselItem>…</CarouselItem>        ← basis-full; basis-1/2 etc. for several per view
 *     </CarouselContent>
 *     <CarouselPrevious /> <CarouselNext /> <CarouselDots />
 *   </Carousel>
 */

type Orientation = "horizontal" | "vertical";
type CarouselState = { index: number; count: number; canPrev: boolean; canNext: boolean };
type CarouselContextValue = {
  orientation: () => Orientation;
  loop: () => boolean;
  state: () => CarouselState;
  setViewport: (el: HTMLDivElement) => void;
  scrollTo: (index: number) => void;
  scrollPrev: () => void;
  scrollNext: () => void;
};

const CarouselContext = createContext<CarouselContextValue | null>(null);

/** The enclosing Carousel's state and controls, for custom parts. */
export function useCarousel() {
  const ctx = useContext(CarouselContext);
  if (!ctx) throw new Error("Carousel parts must be used inside <Carousel>");
  return ctx;
}

/** Start-edge spacing gutter on each CarouselItem (matches `--carousel-gap`). */
function itemLeadInset(el: HTMLElement, horizontal: boolean, rtl: boolean) {
  const s = getComputedStyle(el);
  return parseFloat(horizontal ? (rtl ? s.paddingRight : s.paddingLeft) : s.paddingTop) || 0;
}

export type CarouselProps = JSX.HTMLAttributes<HTMLDivElement> & {
  orientation?: Orientation;
  /** Wrap from the last slide to the first with the buttons and keys. */
  loop?: boolean;
  /** Called with the index of the slide nearest the start edge. */
  onIndexChange?: (index: number) => void;
};

export function Carousel(props: CarouselProps) {
  const rest = omit(props, "class", "orientation", "loop", "onIndexChange", "onKeyDown", "aria-roledescription");
  const orientation = () => props.orientation ?? "horizontal";
  const [state, setState] = createSignal<CarouselState>({ index: 0, count: 0, canPrev: false, canNext: false });
  let vp: HTMLDivElement | undefined;
  let lastIndex = 0;

  const slides = () => Array.from(vp?.querySelectorAll<HTMLElement>(":scope > [data-slot=carousel-track] > [data-slot=carousel-item]") ?? []);
  const geometry = () => {
    const horizontal = orientation() === "horizontal";
    const rtl = horizontal && getComputedStyle(vp!).direction === "rtl";
    const v = vp!.getBoundingClientRect();
    const start = horizontal ? (rtl ? v.right : v.left) : v.top;
    const pos = horizontal ? Math.abs(vp!.scrollLeft) : vp!.scrollTop;
    const max = horizontal ? vp!.scrollWidth - vp!.clientWidth : vp!.scrollHeight - vp!.clientHeight;
    const edgeOf = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      const inset = itemLeadInset(el, horizontal, rtl);
      return horizontal ? (rtl ? r.right - inset : r.left + inset) : r.top + inset;
    };
    return { horizontal, rtl, v, start, pos, max, edgeOf };
  };

  function update() {
    if (!vp) return;
    const items = slides();
    const g = geometry();
    let index = 0;
    let best = Infinity;
    items.forEach((el, i) => {
      const d = Math.abs(g.edgeOf(el) - g.start);
      if (d < best) {
        best = d;
        index = i;
      }
    });
    // At the end of the track the last slide counts as current when it fits.
    const last = items[items.length - 1];
    if (g.max > 0 && g.pos >= g.max - 2 && last) {
      const r = last.getBoundingClientRect();
      const size = (g.horizontal ? r.width : r.height) - itemLeadInset(last, g.horizontal, g.rtl);
      if (size <= (g.horizontal ? vp.clientWidth : vp.clientHeight) + 1) index = Math.max(index, items.length - 1);
    }
    if (lastIndex !== index) {
      lastIndex = index;
      props.onIndexChange?.(index);
    }
    const next = { index, count: items.length, canPrev: g.pos > 2, canNext: g.pos < g.max - 2 };
    const s = state();
    if (s.index !== next.index || s.count !== next.count || s.canPrev !== next.canPrev || s.canNext !== next.canNext) setState(next);
  }

  function scrollTo(i: number) {
    const items = slides();
    const el = items[Math.max(0, Math.min(items.length - 1, i))];
    if (!vp || !el) return;
    const g = geometry();
    const delta = g.edgeOf(el) - g.start;
    vp.scrollBy({ left: g.horizontal ? delta : 0, top: g.horizontal ? 0 : delta, behavior: reducedMotion() ? "auto" : "smooth" });
  }

  function stepBy(dir: -1 | 1) {
    const items = slides();
    if (!vp || !items.length) return;
    const g = geometry();
    const deltaOf = (el: HTMLElement) => (g.horizontal && g.rtl ? g.start - g.edgeOf(el) : g.edgeOf(el) - g.start);
    if (dir < 0) {
      let target = -1;
      items.forEach((el, i) => deltaOf(el) < -2 && (target = i));
      if (target >= 0) scrollTo(target);
      else if (props.loop) scrollTo(items.length - 1);
      return;
    }
    if (g.pos >= g.max - 2) {
      if (props.loop) scrollTo(0);
      return;
    }
    const target = items.findIndex((el) => deltaOf(el) > 2);
    if (target >= 0) scrollTo(target);
    else if (props.loop) scrollTo(0);
  }

  onSettled(() => {
    if (!vp) return;
    const el = vp;
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    const mo = new MutationObserver(update);
    mo.observe(el, { childList: true, subtree: true });
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      ro.disconnect();
      mo.disconnect();
      el.removeEventListener("scroll", update);
    };
  });

  const ctx: CarouselContextValue = {
    orientation,
    loop: () => !!props.loop,
    state,
    setViewport: (el) => (vp = el),
    scrollTo,
    scrollPrev: () => stepBy(-1),
    scrollNext: () => stepBy(1),
  };

  return (
    <CarouselContext value={ctx}>
      <div
        role="region"
        data-slot="carousel"
        data-orientation={orientation()}
        aria-roledescription={props["aria-roledescription"] ?? "carousel"}
        onKeyDown={(e) => {
          if (typeof props.onKeyDown === "function") (props.onKeyDown as (e: KeyboardEvent) => void)(e);
          if (e.defaultPrevented || (e.target as HTMLElement).closest("input,textarea,[contenteditable=true]")) return;
          const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
          const prev = orientation() === "horizontal" ? (rtl ? "ArrowRight" : "ArrowLeft") : "ArrowUp";
          const next = orientation() === "horizontal" ? (rtl ? "ArrowLeft" : "ArrowRight") : "ArrowDown";
          if (e.key === prev) {
            e.preventDefault();
            stepBy(-1);
          } else if (e.key === next) {
            e.preventDefault();
            stepBy(1);
          }
        }}
        class={cn("group/carousel relative", props.class)}
        {...rest}
      />
    </CarouselContext>
  );
}

export function CarouselContent(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  const { orientation, setViewport } = useCarousel();
  return (
    <div data-slot="carousel-viewport" class={cn("isolate min-w-0 transform-gpu overflow-hidden rounded-xl", orientation() === "horizontal" ? "w-full" : "h-full w-full")}>
      <div
        ref={setViewport}
        data-slot="carousel-content"
        tabindex={-1}
        class={cn(
          "w-full min-w-0 scrollbar-none rounded-xl overscroll-contain outline-none",
          orientation() === "horizontal" ? "snap-x snap-mandatory overflow-x-auto" : "h-full snap-y snap-mandatory overflow-y-auto",
        )}
      >
        <div
          data-slot="carousel-track"
          class={cn(
            "flex [--carousel-gap:calc(var(--spacing)*3)]",
            orientation() === "horizontal" ? "-ms-(--carousel-gap)" : "-mt-(--carousel-gap) h-[calc(100%+var(--carousel-gap))] flex-col",
            props.class,
          )}
          {...rest}
        />
      </div>
    </div>
  );
}

export function CarouselItem(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "aria-roledescription");
  const { orientation } = useCarousel();
  return (
    <div
      role="group"
      data-slot="carousel-item"
      aria-roledescription={props["aria-roledescription"] ?? "slide"}
      class={cn(
        "min-w-0 shrink-0 grow-0 basis-full snap-start",
        orientation() === "horizontal" ? "ps-(--carousel-gap) -scroll-ms-(--carousel-gap)" : "pt-(--carousel-gap) -scroll-mt-(--carousel-gap)",
        props.class,
      )}
      {...rest}
    />
  );
}

export function CarouselPrevious(props: ButtonProps) {
  const labels = useLabels("carousel");
  const rest = omit(props, "class", "variant", "size", "aria-label");
  const { state, loop, scrollPrev, orientation } = useCarousel();
  return (
    <Button
      data-slot="carousel-previous"
      variant={props.variant ?? "secondary"}
      size={props.size ?? "icon-sm"}
      disabled={!state().canPrev && !loop()}
      onClick={scrollPrev}
      aria-label={props["aria-label"] ?? labels().previous}
      class={cn("rounded-control", orientation() === "vertical" && "rotate-90", props.class)}
      {...rest}
    >
      <ChevronLeftIcon class="rtl:rotate-180" />
    </Button>
  );
}

export function CarouselNext(props: ButtonProps) {
  const labels = useLabels("carousel");
  const rest = omit(props, "class", "variant", "size", "aria-label");
  const { state, loop, scrollNext, orientation } = useCarousel();
  return (
    <Button
      data-slot="carousel-next"
      variant={props.variant ?? "secondary"}
      size={props.size ?? "icon-sm"}
      disabled={!state().canNext && !loop()}
      onClick={scrollNext}
      aria-label={props["aria-label"] ?? labels().next}
      class={cn("rounded-control", orientation() === "vertical" && "rotate-90", props.class)}
      {...rest}
    >
      <ChevronRightIcon class="rtl:rotate-180" />
    </Button>
  );
}

/**
 * One dot per slide; the current one is a neutral filled pill. Dots stay 6px but sit 18px apart,
 * so each one's 24px target meets its neighbour's without overlapping.
 */
export function CarouselDots(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const labels = useLabels("carousel");
  const rest = omit(props, "class");
  const { state, scrollTo } = useCarousel();
  return (
    <div data-slot="carousel-dots" class={cn("flex items-center justify-center gap-4.5", props.class)} {...rest}>
      <For each={Array.from({ length: state().count }, (_, i) => i)}>
        {(i) => (
          <button
            type="button"
            aria-label={labels().goTo(i + 1)}
            aria-current={i === state().index ? "true" : undefined}
            onClick={() => scrollTo(i)}
            class="relative size-1.5 cursor-pointer rounded-full bg-foreground/16 transition-[background-color,width] duration-standard ease-ash outline-none after:absolute after:-inset-[9px] hover:bg-foreground/32 focus-key:bg-focus aria-current:w-4 aria-current:bg-foreground/72 motion-reduce:transition-none"
          />
        )}
      </For>
    </div>
  );
}
