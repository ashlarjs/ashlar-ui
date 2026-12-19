import type { JSX } from "@solidjs/web";
import { For, Show, createMemo, createSignal, onSettled, type Accessor, type Setter } from "solid-js";
import { CheckCircleIcon, InfoIcon, LoaderIcon, WarningIcon, XCircleIcon, XIcon } from "../icons";
import { reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";
import { useLabels } from "./locale-provider";

/*
 * Toasts as a pile. At rest the newest toast sits in front and up to two older ones peek out
 * behind it, a little smaller, like cards in a stack. Hover or focus the pile and it fans out into
 * a list. Every move (a toast arriving, one leaving, the pile fanning out) is a transform on the
 * same curve, so the others glide to their new places instead of jumping.
 *
 * Arrival: rises from past the edge and settles. Leaving: sinks a little and fades where it stands
 * while the rest close the gap. Swipe: follows the pointer and flies off past the edge once far or
 * fast enough, else springs back. Reduced motion: fades only.
 *
 * The store is our own rather than Kobalte's, because Kobalte removes a toast in the frame it
 * closes, which leaves it no time to leave.
 */

export type ToastType = "default" | "success" | "error" | "warning" | "info" | "loading";
export type ToastPosition = "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";

export type ToastOptions = {
  description?: JSX.Element;
  type?: ToastType;
  /** A button inside the toast. Picking it closes the toast unless `onClick` calls `preventDefault()`. */
  action?: { label: string; onClick: (event: MouseEvent) => void };
  /** Time on screen in ms. `Infinity` keeps it open until closed. */
  duration?: number;
  /** A custom icon in place of the type's. */
  icon?: JSX.Element;
  /** Called when the toast closes, by any means. */
  onDismiss?: () => void;
};

type ToastData = ToastOptions & { title: JSX.Element };
type ToastMessage = JSX.Element | { title: JSX.Element; description?: JSX.Element };
type Phase = "enter" | "open" | "leave";

type Rec = {
  id: number;
  data: Accessor<ToastData>;
  setData: Setter<ToastData>;
  phase: Accessor<Phase>;
  setPhase: Setter<Phase>;
  /** Natural height of the content, in px. */
  height: Accessor<number>;
  setHeight: Setter<number>;
  /** Horizontal drag in px while swiping. */
  swipe: Accessor<number>;
  setSwipe: Setter<number>;
  /** −1 or 1 when it was swiped away, else 0. */
  flung: Accessor<number>;
  setFlung: Setter<number>;
  /** Time left before it closes by itself, in ms. */
  left: number;
  /** Where it stood when it began to leave, so it fades in place while the rest move. */
  frozen: { y: number; scale: number };
};

const [records, setRecords] = createSignal<Rec[]>([]);
let nextId = 1;
/** Default time on screen, set by the Toaster. */
let defaultDuration = 5000;
/** Whether the pile is fanned out; the region keeps it current. */
const [fanned, setFanned] = createSignal(false);

const GAP = 8;
/** How far each older toast peeks out behind the one in front, and how much smaller it is. */
const PEEK = 14;
const SHRINK = 0.05;
const MOVE_MS = 400;
const LEAVE_MS = 200;

const typeIcon = (type?: ToastType) => {
  switch (type) {
    case "success":
      return <CheckCircleIcon class="text-foreground" />;
    case "error":
      return <XCircleIcon class="text-destructive-text" />;
    case "warning":
      return <WarningIcon class="text-warning-text" />;
    case "info":
      return <InfoIcon class="text-muted-foreground" />;
    case "loading":
      return <LoaderIcon class="animate-spin text-muted-foreground motion-reduce:[animation-duration:2.4s]" />;
    default:
      return undefined;
  }
};

const persistent = (d: ToastData) => d.duration === Infinity || d.type === "loading";

/** The toasts still on screen, newest first. */
const live = createMemo(() => records().filter((r) => r.phase() !== "leave").reverse());

/** Where a toast sits in the pile: its distance from the edge and its scale. */
function place(r: Rec, expanded: boolean) {
  const list = live();
  const k = list.indexOf(r);
  if (k < 0) return r.frozen;
  if (expanded) {
    let y = 0;
    for (let i = 0; i < k; i++) y += list[i].height() + GAP;
    return { y, scale: 1 };
  }
  return { y: k * PEEK, scale: Math.max(0, 1 - k * SHRINK) };
}

function show(data: ToastData): number {
  const id = nextId++;
  const [get, set] = createSignal<ToastData>(data);
  const [phase, setPhase] = createSignal<Phase>("enter");
  const [height, setHeight] = createSignal(0);
  const [swipe, setSwipe] = createSignal(0);
  const [flung, setFlung] = createSignal(0);
  const rec: Rec = {
    id,
    data: get,
    setData: set,
    phase,
    setPhase,
    height,
    setHeight,
    swipe,
    setSwipe,
    flung,
    setFlung,
    left: data.duration ?? defaultDuration,
    frozen: { y: 0, scale: 1 },
  };
  setRecords((r) => [...r, rec]);
  return id;
}

function leave(r: Rec, direction = 0) {
  if (r.phase() === "leave") return;
  r.frozen = place(r, fanned());
  r.setFlung(direction);
  r.setPhase("leave");
  r.data().onDismiss?.();
  window.setTimeout(() => setRecords((all) => all.filter((x) => x !== r)), reducedMotion() ? 160 : LEAVE_MS + 40);
}

function dismiss(id?: number) {
  const targets = id === undefined ? records() : records().filter((r) => r.id === id);
  for (const r of targets) leave(r);
}

function normalize(message: ToastMessage, options?: ToastOptions): ToastData {
  if (message && typeof message === "object" && "title" in (message as object)) {
    const m = message as { title: JSX.Element; description?: JSX.Element };
    return { ...options, title: m.title, description: m.description ?? options?.description };
  }
  return { ...options, title: message as JSX.Element };
}

/** Replace an open toast's content in place; its timer starts again. */
function update(id: number, data: ToastMessage & ToastOptions) {
  const r = records().find((x) => x.id === id);
  if (!r || r.phase() === "leave") return;
  const next = normalize(data as ToastMessage, data);
  r.setData(next);
  r.left = next.duration ?? defaultDuration;
}

type Toast = {
  (title: JSX.Element, options?: ToastOptions): number;
  success: (title: JSX.Element, options?: ToastOptions) => number;
  error: (title: JSX.Element, options?: ToastOptions) => number;
  warning: (title: JSX.Element, options?: ToastOptions) => number;
  info: (title: JSX.Element, options?: ToastOptions) => number;
  loading: (title: JSX.Element, options?: ToastOptions) => number;
  /** A loading toast that turns into success or error when the promise settles. Returns the promise. */
  promise: <T>(
    promise: Promise<T> | (() => Promise<T>),
    messages: { loading: ToastMessage; success: ToastMessage | ((value: T) => ToastMessage); error: ToastMessage | ((error: unknown) => ToastMessage) },
    options?: ToastOptions,
  ) => Promise<T>;
  update: typeof update;
  /** Closes one toast, or all of them without an id. */
  dismiss: typeof dismiss;
};

/** Show a toast from anywhere: `toast.success("Saved", { description: "All changes kept" })`. */
export const toast: Toast = Object.assign((title: JSX.Element, options?: ToastOptions) => show({ ...options, title }), {
  success: (title: JSX.Element, options?: ToastOptions) => show({ ...options, title, type: "success" as const }),
  error: (title: JSX.Element, options?: ToastOptions) => show({ ...options, title, type: "error" as const }),
  warning: (title: JSX.Element, options?: ToastOptions) => show({ ...options, title, type: "warning" as const }),
  info: (title: JSX.Element, options?: ToastOptions) => show({ ...options, title, type: "info" as const }),
  loading: (title: JSX.Element, options?: ToastOptions) => show({ ...options, title, type: "loading" as const }),
  promise: <T,>(
    promise: Promise<T> | (() => Promise<T>),
    messages: { loading: ToastMessage; success: ToastMessage | ((value: T) => ToastMessage); error: ToastMessage | ((error: unknown) => ToastMessage) },
    options?: ToastOptions,
  ) => {
    const id = show({ ...normalize(messages.loading, options), type: "loading" });
    const p = typeof promise === "function" ? promise() : promise;
    p.then(
      (value) => {
        const m = typeof messages.success === "function" ? (messages.success as (v: T) => ToastMessage)(value) : messages.success;
        update(id, { ...options, ...normalize(m, options), type: "success" });
      },
      (error) => {
        const m = typeof messages.error === "function" ? (messages.error as (e: unknown) => ToastMessage)(error) : messages.error;
        update(id, { ...options, ...normalize(m, options), type: "error" });
      },
    );
    return p;
  },
  update,
  dismiss,
});

/** Hook form: `const toast = useToast(); toast.success("Saved")`. */
export const useToast = () => toast;

export type ToasterProps = {
  /** Corner or edge the pile sits in. Default "bottom-right". */
  position?: ToastPosition;
  /** Default time on screen in ms. Default 5000. */
  duration?: number;
  /** Toasts shown at once; older ones wait out of sight. Default 3. */
  limit?: number;
  /** Keep the pile fanned out as a list. Default false. */
  expand?: boolean;
  /** Name of the region for screen readers. Default "Notifications". */
  label?: string;
  /** Modifier keys and a key code that move focus to the toasts. Default `["altKey", "KeyT"]`. */
  hotkey?: string[];
  class?: string;
};

// Only the first mounted Toaster renders the region, so a Toaster in each island or example is safe.
const [toasters, setToasters] = createSignal<symbol[]>([]);

/**
 * Render once, near the root of the app. Toasts sit in a corner, lifted above a bottom stack
 * (`--bottom-overlay-offset`) while one is showing. Extra Toasters stay empty until the first unmounts.
 */
export function Toaster(props: ToasterProps) {
  const me = Symbol();
  onSettled(() => {
    setToasters((t) => [...t, me]);
    return () => setToasters((t) => t.filter((x) => x !== me));
  });
  return (
    <Show when={toasters()[0] === me}>
      <ToastRegion {...props} />
    </Show>
  );
}

const MODS: Record<string, string> = { altKey: "Alt", ctrlKey: "Ctrl", metaKey: "⌘", shiftKey: "Shift" };

function ToastRegion(props: ToasterProps) {
  const labels = useLabels("toast");
  const pos = () => props.position ?? "bottom-right";
  const top = () => pos().startsWith("top");
  const limit = () => props.limit ?? 3;
  const [hovered, setHovered] = createSignal(false);
  const [focused, setFocused] = createSignal(false);
  const expanded = () => !!props.expand || hovered() || focused();
  const sync = () => setFanned(expanded());
  const hotkey = () => props.hotkey ?? ["altKey", "KeyT"];
  let list!: HTMLOListElement;

  onSettled(() => {
    defaultDuration = props.duration ?? 5000;
    sync();
    // Count down the toasts in view, except while people are reading the pile or the tab is hidden.
    let last = performance.now();
    const tick = window.setInterval(() => {
      const now = performance.now();
      const dt = now - last;
      last = now;
      if (expanded() || document.hidden) return;
      for (const r of live().slice(0, limit())) {
        if (r.phase() !== "open" || persistent(r.data())) continue;
        r.left -= dt;
        if (r.left <= 0) leave(r);
      }
    }, 100);
    const onKey = (e: KeyboardEvent) => {
      const keys = hotkey();
      const code = keys.find((k) => !(k in MODS));
      const mods = keys.filter((k) => k in MODS) as ("altKey" | "ctrlKey" | "metaKey" | "shiftKey")[];
      if (code && e.code === code && mods.every((m) => e[m]) && live().length) {
        e.preventDefault();
        list.querySelector<HTMLElement>("[data-slot=toast][data-front]")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener("keydown", onKey);
    };
  });

  const frontHeight = () => live()[0]?.height() ?? 0;
  const stackHeight = () => {
    const shown = live().slice(0, limit());
    if (!shown.length) return 0;
    if (expanded()) return shown.reduce((h, r) => h + r.height(), 0) + GAP * (shown.length - 1);
    return frontHeight() + PEEK * (shown.length - 1);
  };
  const swipeDir = () => (pos().endsWith("left") ? -1 : pos().endsWith("right") ? 1 : 0);
  const hotkeyLabel = () => hotkey().map((k) => MODS[k] ?? k.replace(/^Key/, "")).join("+");

  return (
    <section aria-label={labels().region(props.label ?? labels().notifications, hotkeyLabel())} data-slot="toast-region">
      <ol
        ref={list}
        data-slot="toast-viewport"
        data-position={pos()}
        data-expanded={expanded() ? "" : undefined}
        class={cn(
          "fixed z-60 m-0 w-[calc(100%-2rem)] list-none p-0 outline-none sm:w-90",
          "transition-[height,bottom] duration-calm ease-ash motion-reduce:transition-none",
          top() ? "top-4 sm:top-6" : "bottom-[calc(var(--bottom-overlay-offset,0px)+--spacing(4))] sm:bottom-[calc(var(--bottom-overlay-offset,0px)+--spacing(6))]",
          pos().endsWith("left") && "start-4 sm:start-6",
          pos().endsWith("right") && "end-4 sm:end-6",
          pos().endsWith("center") && "start-1/2 -translate-x-1/2",
          props.class,
        )}
        style={{ height: `${stackHeight()}px` }}
        onPointerEnter={() => {
          setHovered(true);
          sync();
        }}
        onPointerLeave={() => {
          setHovered(false);
          sync();
        }}
        onFocusIn={() => {
          setFocused(true);
          sync();
        }}
        onFocusOut={(e) => {
          if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
          setFocused(false);
          sync();
        }}
      >
        <For each={records()}>
          {(r) => <ToastItem rec={r} top={top()} limit={limit()} expanded={expanded()} frontHeight={frontHeight()} swipeDir={swipeDir()} />}
        </For>
      </ol>
    </section>
  );
}

function ToastItem(props: { rec: Rec; top: boolean; limit: number; expanded: boolean; frontHeight: number; swipeDir: number }) {
  const labels = useLabels("toast");
  const r = props.rec;
  const d = () => r.data();
  const icon = () => d().icon ?? typeIcon(d().type);
  const order = () => live().indexOf(r);
  const shown = () => order() >= 0 && order() < props.limit;
  // Older toasts in the pile take the front toast's height, so their edges line up beneath it.
  const behind = () => !props.expanded && order() > 0;
  const [dragging, setDragging] = createSignal(false);
  let inner!: HTMLDivElement;

  onSettled(() => {
    const ro = new ResizeObserver(() => r.setHeight(inner.offsetHeight));
    ro.observe(inner);
    r.setHeight(inner.offsetHeight);
    // Two frames: the first paints it past the edge, the second lets it rise.
    let raf = requestAnimationFrame(() => (raf = requestAnimationFrame(() => r.setPhase((p) => (p === "enter" ? "open" : p)))));
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  });

  const transform = () => {
    const sign = props.top ? 1 : -1;
    const reduced = reducedMotion();
    const phase = r.phase();
    if (phase === "enter") return reduced ? "none" : `translateY(${props.top ? "-" : ""}calc(100% + 24px)) scale(0.96)`;
    if (phase === "leave") {
      const f = r.frozen;
      if (reduced) return `translateY(${sign * f.y}px) scale(${f.scale})`;
      if (r.flung()) return `translateY(${sign * f.y}px) translateX(calc(${r.flung() * 100}% + ${r.flung() * 32}px)) scale(${f.scale})`;
      return `translateY(${sign * f.y - sign * 10}px) scale(${f.scale * 0.95})`;
    }
    const p = place(r, props.expanded);
    const x = r.swipe();
    return `translateY(${sign * p.y}px) translateX(${x}px) scale(${p.scale})`;
  };
  const opacity = () => {
    const phase = r.phase();
    if (phase === "enter" || phase === "leave" || !shown()) return 0;
    const x = Math.abs(r.swipe());
    return x ? Math.max(0.3, 1 - x / 260) : 1;
  };
  const transition = () => {
    if (dragging()) return "none";
    if (reducedMotion()) return "opacity 160ms linear";
    if (r.phase() === "leave") {
      const ms = r.flung() ? LEAVE_MS + 60 : LEAVE_MS;
      return `transform ${ms}ms var(--ease-exit), opacity ${ms}ms var(--ease-exit)`;
    }
    return `transform ${MOVE_MS}ms var(--ease-ash), opacity ${MOVE_MS * 0.7}ms var(--ease-ash), height ${MOVE_MS}ms var(--ease-ash)`;
  };

  // Swipe: follow the pointer toward the edge, then fling it off or let it spring back.
  let startX = 0;
  let startT = 0;
  let pointer = -1;
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0 || r.phase() !== "open" || (e.target as HTMLElement).closest("button,a,input")) return;
    pointer = e.pointerId;
    startX = e.clientX;
    startT = performance.now();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerId !== pointer) return;
    let dx = e.clientX - startX;
    // Against the edge it only gives a little, so it feels attached.
    if (props.swipeDir && Math.sign(dx) !== props.swipeDir) dx *= 1 / (1.5 + Math.abs(dx) / 20);
    r.setSwipe(dx);
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerId !== pointer) return;
    pointer = -1;
    setDragging(false);
    const dx = r.swipe();
    const speed = Math.abs(dx) / Math.max(1, performance.now() - startT);
    const allowed = !props.swipeDir || Math.sign(dx) === props.swipeDir;
    if (dx && allowed && (Math.abs(dx) >= 45 || speed > 0.11)) leave(r, Math.sign(dx));
    else r.setSwipe(0);
  };

  return (
    <li
      data-slot="toast"
      data-type={d().type ?? "default"}
      data-phase={r.phase()}
      data-front={order() === 0 ? "" : undefined}
      role={d().type === "error" ? "alert" : "status"}
      aria-live={d().type === "error" ? "assertive" : "polite"}
      aria-atomic="true"
      aria-hidden={shown() || r.phase() === "leave" ? undefined : "true"}
      tabindex={shown() ? 0 : -1}
      class={cn(
        "absolute inset-x-0 cursor-default touch-pan-y overflow-hidden rounded-xl bg-popover text-popover-foreground shadow-surface outline-none select-none focus-key:focus-border",
        props.top ? "top-0 origin-top" : "bottom-0 origin-bottom",
        (!shown() || r.phase() === "leave") && "pointer-events-none",
      )}
      style={{
        transform: transform(),
        opacity: opacity(),
        transition: transition(),
        height: `${behind() && props.frontHeight ? props.frontHeight : r.height()}px`,
        "z-index": String(100 - Math.max(0, order())),
      }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        e.stopPropagation();
        leave(r);
      }}
    >
      <div
        ref={inner}
        class={cn(
          "relative flex items-start gap-3 p-4 pe-10 transition-opacity duration-standard ease-ash [&_svg]:size-4.5 [&_svg]:shrink-0",
          behind() && "opacity-0",
        )}
      >
        {/* Keyed on the type, so a loading toast that turns into success or error pops its new icon in. */}
        <For each={icon() ? [d().type ?? "default"] : []}>
          {() => <span class="mt-px flex animate-pop motion-reduce:animate-none">{icon()}</span>}
        </For>
        <div class="flex min-w-0 flex-1 flex-col gap-0.5">
          <div data-slot="toast-title" class="text-ui font-medium">
            {d().title}
          </div>
          <Show when={d().description}>
            <div data-slot="toast-description" class="text-ui text-muted-foreground">
              {d().description}
            </div>
          </Show>
          <Show when={d().action}>
            {(action) => (
              <button
                type="button"
                data-slot="toast-action"
                class="mt-2 inline-flex h-7 w-fit cursor-pointer items-center rounded-md bg-card px-2.5 text-ui-sm font-medium shadow-raised transition-[box-shadow,background-color] duration-instant ease-out outline-none hover:bg-accent hover:shadow-raised-hover focus-key:focus-border"
                onClick={(e) => {
                  action().onClick(e);
                  if (!e.defaultPrevented) leave(r);
                }}
              >
                {action().label}
              </button>
            )}
          </Show>
        </div>
        <button
          type="button"
          aria-label={labels().close}
          data-slot="toast-close"
          onClick={() => leave(r)}
          class="absolute end-3 top-3 inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-instant outline-none hover:bg-muted hover:text-foreground focus-key:focus-border [&_svg]:size-3.5!"
        >
          <XIcon />
        </button>
      </div>
    </li>
  );
}

/** Wrapper form: renders its children and the toaster. */
export function ToastProvider(props: ToasterProps & { children?: JSX.Element }) {
  return (
    <>
      {props.children}
      <Toaster {...props} />
    </>
  );
}
