// Namespace import: `Dialog.Content` on the merged root is replaced by AlertDialogContent once
// @kobalte/core/alert-dialog loads (it Object.assigns onto the same function), the named exports are not.
import * as KDialog from "@kobalte/core/dialog";
import type { JSX } from "@solidjs/web";
import { Show, createEffect, createSignal, untrack, createUniqueId, onSettled, omit } from "solid-js";
import { animate } from "motion";
import { MinusIcon, PlusIcon, XIcon } from "../icons";
import { DURATION, EASE_OUT, reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";
import { Button } from "./button";

/*
 * Pan and zoom for any surface, and an image that opens full screen, growing out of its thumbnail.
 *
 *   <ImageZoom src="/shot.png" alt="Dashboard" caption="The new dashboard" />
 *
 *   const zoom = createZoomPan({ maxZoom: 6 });
 *   <ZoomPan zoom={zoom}><img src="/map.png" alt="" /></ZoomPan>
 *
 * Wheel, pinch and trackpad gestures zoom around the pointer; a click zooms to 2× or back; a drag
 * pans once zoomed. From the keyboard: + and − zoom, 0 resets, arrows pan.
 */

export type ZoomView = { scale: number; x: number; y: number };
const IDENTITY: ZoomView = { scale: 1, x: 0, y: 0 };
type Point = { x: number; y: number };

export type ZoomPanOptions = {
  /** Largest scale. Default 4. */
  maxZoom?: number;
  /** What the zoomed content may not pull away from: its own box, or the window (for full-screen viewers). */
  bounds?: "viewport" | "surface";
};

export type ZoomPanController = {
  view: () => ZoomView;
  /** True while a drag or pinch is under way (transitions are off then). */
  gesture: () => boolean;
  maxZoom: number;
  /** Multiply the scale by `factor` around a client point (default: the surface centre). */
  zoomBy: (factor: number, clientX?: number, clientY?: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  reset: () => void;
  /** Used by `ZoomPan`. */
  surface: () => HTMLDivElement | undefined;
  setSurface: (el: HTMLDivElement) => void;
  setView: (v: ZoomView) => void;
  setGesture: (on: boolean) => void;
  scaled: (from: ZoomView, scale: number, p: Point, q?: Point) => ZoomView;
};

/** Pan and zoom state for one surface. Pair it with `<ZoomPan zoom={…}>`. */
export function createZoomPan(options: ZoomPanOptions = {}): ZoomPanController {
  const maxZoom = options.maxZoom ?? 4;
  let surface: HTMLDivElement | undefined;
  const [view, setViewState] = createSignal<ZoomView>(IDENTITY);
  const [gesture, setGesture] = createSignal(false);

  const clamp = (v: ZoomView): ZoomView => {
    const scale = Math.min(maxZoom, Math.max(1, v.scale));
    if (!surface || scale <= 1.001) return IDENTITY;
    const r = surface.getBoundingClientRect();
    const b =
      options.bounds === "viewport"
        ? { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight }
        : { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    // Keep the scaled content covering the bounds (or centred in them when it's smaller).
    const axis = (t: number, lo: number, hi: number, center: number, size: number) => {
      const half = (size * scale) / 2;
      const a = hi - center - half;
      const c = lo - center + half;
      return Math.min(Math.max(t, Math.min(a, c)), Math.max(a, c));
    };
    return {
      scale,
      x: axis(v.x, b.left, b.right, r.left + r.width / 2, r.width),
      y: axis(v.y, b.top, b.bottom, r.top + r.height / 2, r.height),
    };
  };
  const setView = (v: ZoomView) => setViewState(clamp(v));

  /** The view after scaling `from` so the point under `p` ends up under `q`. */
  const scaled = (from: ZoomView, scale: number, p: Point, q: Point = p): ZoomView => {
    if (!surface) return from;
    const r = surface.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const s = Math.min(maxZoom, Math.max(1, scale));
    const k = s / from.scale;
    return { scale: s, x: q.x - cx - k * (p.x - cx - from.x), y: q.y - cy - k * (p.y - cy - from.y) };
  };

  const zoomBy = (factor: number, clientX?: number, clientY?: number) => {
    if (!surface) return;
    const r = surface.getBoundingClientRect();
    const from = view();
    setView(scaled(from, from.scale * factor, { x: clientX ?? r.left + r.width / 2, y: clientY ?? r.top + r.height / 2 }));
  };

  return {
    view,
    gesture,
    maxZoom,
    zoomBy,
    zoomIn: () => zoomBy(1.5),
    zoomOut: () => zoomBy(1 / 1.5),
    reset: () => setView(IDENTITY),
    surface: () => surface,
    setSurface: (el) => (surface = el),
    setView,
    setGesture,
    scaled,
  };
}

export type ZoomPanProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "onPointerDown" | "onPointerMove" | "onPointerUp" | "onPointerCancel"> & {
  /** The controller from `createZoomPan`. */
  zoom: ZoomPanController;
  /** Class for the transformed layer that holds the content. */
  contentClass?: string;
};

/** A focusable surface whose content zooms and pans. */
export function ZoomPan(props: ZoomPanProps) {
  const rest = omit(props, "zoom", "class", "contentClass", "children", "onKeyDown", "ref");
  const z = props.zoom;
  const pointers = new Map<number, Point>();
  let start: { view: ZoomView; x: number; y: number; dist: number; moved: boolean } | null = null;

  const snapshot = () => {
    const pts = [...pointers.values()];
    const mid = pts.reduce((a, p) => ({ x: a.x + p.x / pts.length, y: a.y + p.y / pts.length }), { x: 0, y: 0 });
    const dist = pts.length > 1 ? Math.hypot(pts[0]!.x - pts[1]!.x, pts[0]!.y - pts[1]!.y) : 0;
    return { mid, dist };
  };
  const begin = (moved: boolean) => {
    const { mid, dist } = snapshot();
    start = { view: z.view(), x: mid.x, y: mid.y, dist, moved };
  };

  const onPointerDown = (e: PointerEvent & { currentTarget: HTMLDivElement }) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    begin(pointers.size > 1);
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!pointers.has(e.pointerId) || !start) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const s = start;
    const { mid, dist } = snapshot();
    if (!s.moved && Math.hypot(mid.x - s.x, mid.y - s.y) < 4 && pointers.size < 2) return;
    if (!s.moved) {
      s.moved = true;
      z.setGesture(true);
    }
    if (pointers.size > 1 && s.dist > 0) z.setView(z.scaled(s.view, s.view.scale * (dist / s.dist), { x: s.x, y: s.y }, mid));
    else if (s.view.scale > 1) z.setView({ ...s.view, x: s.view.x + mid.x - s.x, y: s.view.y + mid.y - s.y });
  };
  const onPointerUp = (e: PointerEvent) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    const s = start;
    if (pointers.size > 0) return begin(true);
    start = null;
    z.setGesture(false);
    if (!s || s.moved || e.type === "pointercancel") return;
    // A click: zoom to 2× at the pointer, or back out.
    if (z.view().scale > 1) z.reset();
    else z.setView(z.scaled(z.view(), 2, { x: e.clientX, y: e.clientY }));
  };

  const onKeyDown = (e: KeyboardEvent & { currentTarget: HTMLDivElement; target: Element }) => {
    if (typeof props.onKeyDown === "function") (props.onKeyDown as (e: KeyboardEvent) => void)(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    const v = z.view();
    const pan: Record<string, [number, number]> = { ArrowLeft: [48, 0], ArrowRight: [-48, 0], ArrowUp: [0, 48], ArrowDown: [0, -48] };
    if (e.key === "+" || e.key === "=") z.zoomIn();
    else if (e.key === "-" || e.key === "_") z.zoomOut();
    else if (e.key === "0") z.reset();
    else if (pan[e.key] && v.scale > 1) z.setView({ ...v, x: v.x + pan[e.key]![0], y: v.y + pan[e.key]![1] });
    else return;
    e.preventDefault();
  };

  let el!: HTMLDivElement;
  onSettled(() => {
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
      z.zoomBy(Math.exp(-e.deltaY * unit * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX, e.clientY);
    };
    // Safari's trackpad pinch.
    let gestureStart = 1;
    const onGestureStart = (e: Event) => {
      e.preventDefault();
      gestureStart = z.view().scale;
    };
    const onGestureChange = (e: Event) => {
      e.preventDefault();
      const g = e as Event & { scale: number; clientX: number; clientY: number };
      z.setView(z.scaled(z.view(), gestureStart * g.scale, { x: g.clientX, y: g.clientY }));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("gesturestart", onGestureStart);
    el.addEventListener("gesturechange", onGestureChange);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("gesturestart", onGestureStart);
      el.removeEventListener("gesturechange", onGestureChange);
    };
  });

  return (
    <div
      ref={(node) => {
        el = node;
        z.setSurface(node);
        if (typeof props.ref === "function") (props.ref as (el: HTMLDivElement) => void)(node);
      }}
      data-slot="zoom-pan"
      data-zoomed={z.view().scale > 1 ? "" : undefined}
      data-gesture={z.gesture() ? "" : undefined}
      role="group"
      tabindex={0}
      class={cn(
        "relative cursor-zoom-in touch-none outline-none select-none focus-visible:ring-2 focus-visible:ring-ring data-gesture:cursor-grabbing data-zoomed:cursor-grab",
        props.class,
      )}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
      {...rest}
    >
      <div
        data-slot="zoom-pan-content"
        class={cn(
          "size-full origin-center",
          !z.gesture() && "transition-transform duration-standard ease-ash motion-reduce:transition-none",
          props.contentClass,
        )}
        style={{ transform: `translate3d(${z.view().x}px, ${z.view().y}px, 0) scale(${z.view().scale})` }}
      >
        {props.children}
      </div>
    </div>
  );
}

export type ZoomToolbarProps = JSX.HTMLAttributes<HTMLDivElement> & {
  zoom: ZoomPanController;
  /** Called by the close button; leave out to hide it. */
  onClose?: () => void;
  zoomInLabel?: string;
  zoomOutLabel?: string;
  closeLabel?: string;
};

/** Zoom out, zoom in and close, for the top corner of a full-screen viewer. */
export function ZoomToolbar(props: ZoomToolbarProps) {
  const rest = omit(props, "zoom", "class", "onClose", "zoomInLabel", "zoomOutLabel", "closeLabel");
  return (
    <div data-slot="zoom-toolbar" class={cn("flex items-center gap-1", props.class)} {...rest}>
      <Button variant="glass" size="icon-sm" aria-label={props.zoomOutLabel ?? "Zoom out"} disabled={props.zoom.view().scale <= 1} onClick={() => props.zoom.zoomOut()}>
        <MinusIcon />
      </Button>
      <Button
        variant="glass"
        size="icon-sm"
        aria-label={props.zoomInLabel ?? "Zoom in"}
        disabled={props.zoom.view().scale >= props.zoom.maxZoom}
        onClick={() => props.zoom.zoomIn()}
      >
        <PlusIcon />
      </Button>
      <Show when={props.onClose}>
        <Button variant="glass" size="icon-sm" aria-label={props.closeLabel ?? "Close"} onClick={() => props.onClose!()}>
          <XIcon />
        </Button>
      </Show>
    </div>
  );
}

/* ───────────────────────── Image zoom ───────────────────────── */

type Box = { x: number; y: number; width: number; height: number };

/** The largest box for the image inside the window, leaving room below for a caption. */
function fitBox(aspect: number, naturalWidth: number, caption: boolean): Box {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const pad = vw < 640 ? 12 : 48;
  const below = caption ? 64 : 0;
  const width = Math.max(1, Math.min(vw - pad * 2, (vh - pad * 2 - below) * aspect, naturalWidth > 0 ? naturalWidth : Infinity));
  const height = width / aspect;
  return { x: (vw - width) / 2, y: (vh - below - height) / 2, width, height };
}

/** The transform that draws a box laid out at `to` over the box `from`. */
function flip(from: Box, to: Box) {
  return {
    x: from.x + from.width / 2 - (to.x + to.width / 2),
    y: from.y + from.height / 2 - (to.y + to.height / 2),
    scaleX: from.width / to.width,
    scaleY: from.height / to.height,
  };
}

export type ImageZoomProps = Omit<JSX.ImgHTMLAttributes<HTMLImageElement>, "children"> & {
  /** A larger file to show when open. Defaults to the thumbnail's own source. */
  zoomSrc?: string;
  /** Shown under the thumbnail and under the open image. */
  caption?: JSX.Element;
  /** Largest zoom inside the viewer. Default 4. */
  maxZoom?: number;
  /** An image element to use as the thumbnail instead of `src`. */
  children?: JSX.Element;
  /** Class for the root (the trigger, or the figure when there is a caption). */
  rootClass?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The trigger's accessible name. Default "Enlarge image" plus the alt text. */
  enlargeLabel?: string;
};

type Stage = { box: Box; from: Box | null; thumbSrc: string; fullSrc: string };

/** An image that opens full size, zooms and pans. */
export function ImageZoom(props: ImageZoomProps) {
  const imgProps = omit(
    props,
    "src",
    "zoomSrc",
    "alt",
    "caption",
    "maxZoom",
    "children",
    "class",
    "rootClass",
    "open",
    "defaultOpen",
    "onOpenChange",
    "enlargeLabel",
  );
  const zoom = createZoomPan({ maxZoom: props.maxZoom ?? 4, bounds: "viewport" });
  const captionId = createUniqueId();
  let trigger!: HTMLButtonElement;
  let frame: HTMLDivElement | undefined;

  // `mounted` keeps the viewer on screen while it animates closed; `open` is what the user asked for.
  const [mounted, setMounted] = createSignal(props.open ?? props.defaultOpen ?? false);
  const [closing, setClosing] = createSignal(false);
  const [stage, setStage] = createSignal<Stage | null>(null);
  const [loaded, setLoaded] = createSignal(false);

  const measure = (): Stage => {
    const img = trigger.querySelector("img");
    const rect = img?.getBoundingClientRect();
    const visible = rect && rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
    const from = visible ? { x: rect.left, y: rect.top, width: rect.width, height: rect.height } : null;
    const nw = img?.naturalWidth ?? 0;
    const nh = img?.naturalHeight ?? 0;
    const aspect = nw && nh ? nw / nh : rect && rect.height ? rect.width / rect.height : 4 / 3;
    const thumbSrc = img?.currentSrc || img?.src || props.src || "";
    return { box: fitBox(aspect, props.zoomSrc ? 0 : nw, props.caption != null), from, thumbSrc, fullSrc: props.zoomSrc ?? thumbSrc };
  };

  const show = () => {
    setStage(measure());
    setLoaded(false);
    setClosing(false);
    setMounted(true);
  };

  const hide = () => {
    if (!mounted() || closing()) return;
    zoom.reset();
    const s = stage();
    const from = measure().from;
    setClosing(true);
    const done = () => {
      setMounted(false);
      setClosing(false);
      setStage(null);
    };
    if (!frame || !s) return done();
    // Shrink back into the thumbnail (or fade when it's off screen or motion is reduced).
    const fade = reducedMotion() || !from;
    animate(
      frame,
      fade ? { opacity: 0 } : { ...flip(from!, s.box), opacity: 1 },
      { duration: fade ? DURATION.quick : DURATION.standard, ease: [0.4, 0, 1, 1] },
    ).then(done, done);
  };

  const setOpen = (next: boolean) => {
    if (next === (mounted() && !closing())) return;
    if (next) show();
    else hide();
    props.onOpenChange?.(next);
  };

  // A controlled `open`.
  createEffect(
    () => props.open,
    (open) => {
      if (open === undefined) return;
      untrack(() => {
        if (open && !(mounted() && !closing())) show();
        else if (!open && mounted()) hide();
      });
    },
  );

  onSettled(() => {
    if (mounted() && !stage()) setStage(measure());
    const onResize = () => stage() && setStage({ ...stage()!, box: measure().box });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  });

  const enter = (el: HTMLDivElement) => {
    frame = el;
    const s = stage();
    if (!s) return;
    const fade = reducedMotion() || !s.from;
    if (fade) animate(el, { opacity: [0, 1] }, { duration: DURATION.quick, ease: EASE_OUT });
    else {
      const f = flip(s.from!, s.box);
      animate(
        el,
        { x: [f.x, 0], y: [f.y, 0], scaleX: [f.scaleX, 1], scaleY: [f.scaleY, 1] },
        { duration: DURATION.calm, ease: EASE_OUT },
      );
    }
  };

  const viewing = () => mounted() && !!stage()?.from && !reducedMotion();
  const label = () => props.enlargeLabel ?? (props.alt ? `Enlarge image: ${props.alt}` : "Enlarge image");

  const Trigger = () => (
    <KDialog.Trigger
      ref={(el: HTMLButtonElement) => {
        trigger = el;
      }}
      data-slot="image-zoom-trigger"
      // The thumbnail hides while the open image stands in for it, so the two never show at once.
      data-viewing={viewing() ? "" : undefined}
      aria-label={label()}
      class={cn(
        "relative block max-w-full cursor-zoom-in rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-viewing:opacity-0",
        props.caption == null && props.rootClass,
      )}
    >
      {props.children ?? (
        <img
          data-slot="image-zoom-image"
          src={props.src}
          alt={props.alt ?? ""}
          loading="lazy"
          decoding="async"
          class={cn("block h-auto max-w-full rounded-lg media-outline", props.class)}
          {...imgProps}
        />
      )}
    </KDialog.Trigger>
  );

  return (
    <KDialog.Root open={mounted()} onOpenChange={setOpen}>
      <Show when={props.caption != null} fallback={<Trigger />}>
        <figure data-slot="image-zoom" class={cn("inline-flex max-w-full flex-col gap-2", props.rootClass)}>
          <Trigger />
          <figcaption data-slot="image-zoom-caption" class="text-center text-ui-sm text-pretty text-muted-foreground">
            {props.caption}
          </figcaption>
        </figure>
      </Show>
      <KDialog.Portal>
        <KDialog.Overlay
          data-slot="image-zoom-backdrop"
          data-closing={closing() ? "" : undefined}
          class="fixed inset-0 z-50 bg-black/80 transition-opacity duration-standard ease-ash data-closing:opacity-0 data-closing:duration-quick data-closing:ease-exit data-expanded:animate-in data-expanded:fade-in-0 data-expanded:duration-calm"
        />
        <Show when={stage()}>
          {(s) => (
            <KDialog.Content
              data-slot="image-zoom-popup"
              data-closing={closing() ? "" : undefined}
              aria-describedby={props.caption != null ? captionId : undefined}
              class="group/zoom fixed z-50 outline-none"
              style={{ left: `${s().box.x}px`, top: `${s().box.y}px`, width: `${s().box.width}px`, height: `${s().box.height}px` }}
              onOpenAutoFocus={(e: Event) => {
                e.preventDefault();
                zoom.surface()?.focus();
              }}
              onCloseAutoFocus={(e: Event) => {
                e.preventDefault();
                trigger.focus({ preventScroll: true });
              }}
            >
              <KDialog.Title class="sr-only">{props.alt || "Image"}</KDialog.Title>
              <div ref={enter} data-slot="image-zoom-frame" class="size-full">
                <ZoomPan zoom={zoom} aria-label={props.alt || "Image"} class="size-full rounded-lg">
                  {/* The thumbnail's file is already decoded: it stands in until the larger one loads. */}
                  <Show when={s().fullSrc !== s().thumbSrc && !loaded() && s().thumbSrc}>
                    <img src={s().thumbSrc} alt="" aria-hidden="true" class="absolute inset-0 size-full rounded-lg object-contain" draggable={false} />
                  </Show>
                  <img
                    src={s().fullSrc}
                    alt={props.alt ?? ""}
                    draggable={false}
                    onLoad={() => setLoaded(true)}
                    class="relative size-full rounded-lg object-contain media-outline"
                  />
                </ZoomPan>
              </div>
              <ZoomToolbar
                zoom={zoom}
                onClose={() => setOpen(false)}
                class="fixed end-3 top-3 transition-opacity duration-quick group-data-closing/zoom:opacity-0"
              />
              <Show when={props.caption != null}>
                <div class="pointer-events-none fixed inset-x-0 bottom-4 flex justify-center px-4">
                  <p
                    id={captionId}
                    class="pointer-events-auto max-w-xl rounded-lg bg-card/80 px-3 py-1.5 text-center text-ui text-pretty text-foreground shadow-raised backdrop-blur-xl"
                  >
                    {props.caption}
                  </p>
                </div>
              </Show>
            </KDialog.Content>
          )}
        </Show>
      </KDialog.Portal>
    </KDialog.Root>
  );
}
