import type { JSX } from "@solidjs/web";
import { Show, createEffect, createSignal, omit, onSettled, untrack } from "solid-js";
import { animate, type AnimationPlaybackControls } from "motion";
import { RefreshIcon } from "../icons";
import { DURATION, EASE_OUT, reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";
import { ScrollArea, type ScrollAreaProps } from "./scroll-area";
import { Spinner } from "./spinner";
import { useLabels } from "./locale-provider";

/*
 * A scroll container with pull-to-refresh: drag down from the top against resistance, the arrow
 * winds up and turns primary at the threshold, release to run `onRefresh` while a loader spins,
 * then the content settles back. Works with touch, pen and mouse.
 *
 *   <PullToRefresh class="h-96" onRefresh={() => refetch()}>…</PullToRefresh>
 *
 * Under reduced motion the content jumps between its places instead of gliding.
 */

export type PullToRefreshStatus = "idle" | "pulling" | "ready" | "refreshing";

export type PullToRefreshProps = Omit<ScrollAreaProps, "viewportRef"> & {
  /** Runs once the pull passes the threshold and is released. Return a promise to hold the spinner. */
  onRefresh: () => void | Promise<void>;
  /** Keep the spinner showing while a refresh you manage runs. */
  refreshing?: boolean;
  disabled?: boolean;
  /** Resisted pull distance (px) that arms the refresh. Default 64. */
  threshold?: number;
  /** Ceiling of the resisted pull (px). Default 120. */
  maxPull?: number;
  /** Content offset (px) while refreshing. Default 56. */
  holdDistance?: number;
  pullingLabel?: JSX.Element;
  releaseLabel?: JSX.Element;
  refreshingLabel?: JSX.Element;
  /** Called whenever the gesture status changes. */
  onStatusChange?: (status: PullToRefreshStatus) => void;
  /** Classes for the content that moves with the pull. */
  contentClass?: string;
};

/** Rubber band: the further you pull, the less the content follows. */
const resist = (distance: number, max: number) => max * (1 - Math.exp(-Math.max(0, distance) / max));

export function PullToRefresh(props: PullToRefreshProps) {
  const labels = useLabels("pullToRefresh");
  const rest = omit(
    props,
    "class",
    "children",
    "onRefresh",
    "refreshing",
    "disabled",
    "threshold",
    "maxPull",
    "holdDistance",
    "pullingLabel",
    "releaseLabel",
    "refreshingLabel",
    "onStatusChange",
    "contentClass",
  );
  const threshold = () => props.threshold ?? 64;
  const hold = () => props.holdDistance ?? 56;
  const [y, setY] = createSignal(0);
  const [status, setStatusState] = createSignal<PullToRefreshStatus>("idle");
  const [viewport, setViewport] = createSignal<HTMLDivElement>();
  let running = false;
  let glide: AnimationPlaybackControls | undefined;

  const setStatus = (next: PullToRefreshStatus) => {
    if (untrack(status) === next) return;
    setStatusState(next);
    props.onStatusChange?.(next);
  };
  const settle = (to: number) => {
    glide?.stop();
    if (reducedMotion()) return void setY(to);
    glide = animate(untrack(y), to, { duration: DURATION.calm, ease: EASE_OUT, onUpdate: setY });
  };

  const busy = () => status() === "refreshing" || !!props.refreshing;
  const ready = () => status() === "ready";
  const progress = () => Math.min(1, y() / threshold());

  // Hold the content open while a refresh runs (ours or the parent's); close once neither is running.
  createEffect(
    () => !!props.refreshing,
    (refreshing) => {
      if (refreshing) {
        setStatus("refreshing");
        settle(hold());
      } else if (untrack(status) === "refreshing" && !running) {
        setStatus("idle");
        settle(0);
      }
    },
  );

  const release = async () => {
    if (untrack(status) === "ready") {
      setStatus("refreshing");
      running = true;
      settle(hold());
      try {
        await props.onRefresh();
      } finally {
        running = false;
        if (!props.refreshing) {
          setStatus("idle");
          settle(0);
        }
      }
    } else if (untrack(status) === "pulling") {
      setStatus("idle");
      settle(0);
    }
  };

  // Native listeners, so touchmove can be non-passive and keep the page still while we own the pull.
  onSettled(() => {
    const el = viewport();
    if (!el || props.disabled) return;
    let start: { x: number; y: number } | null = null;
    let pulling = false;
    const begin = (cx: number, cy: number) => {
      if (busy() || el.scrollTop > 0) return;
      start = { x: cx, y: cy };
      pulling = false;
    };
    const move = (cx: number, cy: number, prevent: () => void) => {
      if (!start) return;
      const dy = cy - start.y;
      const dx = cx - start.x;
      if (!pulling) {
        if (Math.abs(dy) < 4 && Math.abs(dx) < 4) return;
        // Only claim a downward, mostly vertical drag at the very top.
        if (dy <= 0 || Math.abs(dx) > Math.abs(dy) || el.scrollTop > 0) {
          start = null;
          return;
        }
        pulling = true;
        glide?.stop();
      }
      prevent();
      const pulled = resist(dy, props.maxPull ?? 120);
      setY(pulled);
      const armed = pulled >= threshold();
      if (armed && untrack(status) !== "ready") {
        navigator.vibrate?.(8);
        setStatus("ready");
      } else if (!armed && untrack(status) !== "pulling") setStatus("pulling");
    };
    const end = () => {
      if (pulling) void release();
      start = null;
      pulling = false;
    };
    const onTouchStart = (e: TouchEvent) => begin(e.touches[0]!.clientX, e.touches[0]!.clientY);
    const onTouchMove = (e: TouchEvent) => move(e.touches[0]!.clientX, e.touches[0]!.clientY, () => e.cancelable && e.preventDefault());
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch" && e.button === 0) begin(e.clientX, e.clientY);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const was = pulling;
      move(e.clientX, e.clientY, () => e.preventDefault());
      // Capture only once the pull is claimed, so plain clicks inside still land.
      if (pulling && !was) {
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          // The pointer may already be gone.
        }
      }
    };
    const onPointerUp = (e: PointerEvent) => e.pointerType !== "touch" && end();
    const listeners: [string, EventListener, AddEventListenerOptions?][] = [
      ["touchstart", onTouchStart as EventListener, { passive: true }],
      ["touchmove", onTouchMove as EventListener, { passive: false }],
      ["touchend", end],
      ["touchcancel", end],
      ["pointerdown", onPointerDown as EventListener],
      ["pointermove", onPointerMove as EventListener],
      ["pointerup", onPointerUp as EventListener],
      ["pointercancel", onPointerUp as EventListener],
    ];
    for (const [type, fn, opts] of listeners) el.addEventListener(type, fn, opts);
    return () => {
      for (const [type, fn] of listeners) el.removeEventListener(type, fn);
    };
  });

  const text = () => (busy() ? (props.refreshingLabel ?? labels().refreshing) : ready() ? (props.releaseLabel ?? labels().release) : (props.pullingLabel ?? labels().pulling));

  return (
    <ScrollArea
      data-slot="pull-to-refresh"
      data-status={status()}
      aria-busy={busy() ? "true" : undefined}
      viewportRef={setViewport}
      viewportClass="overscroll-y-contain bg-inherit [-webkit-touch-callout:none]"
      class={cn("isolate", props.class)}
      {...rest}
    >
      {/* Clips the pulled content so the pull never grows the scroll range. */}
      <div class="relative min-h-full overflow-clip bg-inherit">
        {/* The indicator sits in the gap the content opens up. */}
        <div
          aria-hidden="true"
          data-slot="pull-to-refresh-indicator"
          class="pointer-events-none absolute inset-x-0 top-0 z-0 flex items-center justify-center gap-2 pt-2"
          style={{
            transform: `translateY(${Math.min(y(), hold()) / 2 - 20}px)`,
            opacity: busy() ? 1 : Math.min(1, Math.max(0, (y() - 4) / (threshold() * 0.6))),
          }}
        >
          <span
            class={cn(
              "relative flex size-9 items-center justify-center rounded-full shadow-raised transition-[background-color,color,scale] duration-standard ease-spring motion-reduce:transition-colors",
              ready() || busy() ? "bg-primary text-primary-foreground shadow-primary" : "bg-card text-muted-foreground",
              ready() && "motion-safe:scale-110",
            )}
          >
            <Show
              when={!busy()}
              fallback={<Spinner size={16} label="Refreshing" />}
            >
              <svg viewBox="0 0 36 36" class="absolute inset-0 size-full -rotate-90">
                <circle
                  cx={18}
                  cy={18}
                  r={15}
                  fill="none"
                  stroke="currentColor"
                  stroke-opacity={0.35}
                  stroke-width={2}
                  stroke-linecap="round"
                  pathLength={1}
                  stroke-dasharray="1 1"
                  stroke-dashoffset={1 - progress()}
                />
              </svg>
              <span class="flex motion-safe:[transform:rotate(var(--ptr-turn))]" style={{ "--ptr-turn": `${-90 + progress() * 270}deg` }}>
                <RefreshIcon class="size-4" />
              </span>
            </Show>
          </span>
          <span class="text-ui-sm font-medium text-muted-foreground">{text()}</span>
        </div>
        <div
          data-slot="pull-to-refresh-content"
          class={cn("relative z-10 bg-inherit", (status() === "pulling" || ready()) && "select-none", props.contentClass)}
          style={{ transform: y() ? `translateY(${y()}px)` : undefined }}
        >
          {props.children}
        </div>
      </div>
      <span role="status" aria-live="polite" class="sr-only">
        {busy() ? props.refreshingLabel ?? labels().refreshing : ""}
      </span>
    </ScrollArea>
  );
}
