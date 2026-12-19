import type { JSX } from "@solidjs/web";
import { Show, createSignal, omit, onSettled } from "solid-js";
import { animate } from "motion";
import { MonitorIcon, MoonIcon, SunIcon } from "../icons";
import { cn } from "../lib/utils";
import { DURATION, EASE_OUT, FADE_REDUCED, reducedMotion } from "../lib/motion";
import { SegmentedControl } from "./segmented-control";
import { WithTooltip } from "./tooltip";
import { useLabels } from "./locale-provider";

/*
 * Light / dark (or light / dark / system) controls that flip the `.dark` class on <html>, store the
 * choice in localStorage and repaint the page through the View Transition API with a circular reveal
 * from the click point. Falls back to an instant swap when the API is missing or motion is reduced.
 * Every toggle on the page stays in sync through a window event and storage events.
 */

export type Theme = "light" | "dark";
/** A stored choice. "system" means no stored value: the page follows the OS setting. */
export type ThemeMode = Theme | "system";

/** Window event fired after the theme changes, so other toggles (or your own code) can stay in sync. */
export const THEME_CHANGE_EVENT = "theme-change";
export type ThemeChangeDetail = { theme: Theme; storageKey: string; mode?: ThemeMode };

const DARK_QUERY = "(prefers-color-scheme: dark)";
const isTheme = (v: unknown): v is Theme => v === "light" || v === "dark";
const systemTheme = (): Theme => (window.matchMedia(DARK_QUERY).matches ? "dark" : "light");
const readTheme = (): Theme => (document.documentElement.classList.contains("dark") ? "dark" : "light");

function readMode(storageKey: string): ThemeMode {
  try {
    const v = localStorage.getItem(storageKey);
    return isTheme(v) ? v : "system";
  } catch {
    return "system";
  }
}

/**
 * Inline this in <head> before any content so the first paint already has the right theme. Reads the
 * same key as the toggles; with no stored value it follows the OS, and keeps following it.
 */
export function getThemeScript(storageKey = "theme") {
  const key = JSON.stringify(storageKey);
  return `(function(){var e=document.documentElement,q=matchMedia("${DARK_QUERY}");function v(){try{return localStorage.getItem(${key})}catch(_){return null}}function a(){var s=v(),d=s==="dark"||(s!=="light"&&q.matches);e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light"}a();q.addEventListener("change",function(){var s=v();if(s!=="light"&&s!=="dark")a()})})()`;
}

function applyTheme(theme: Theme, storageKey: string, mode: ThemeMode | null) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  if (mode !== null) {
    try {
      if (mode === "system") localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, mode);
    } catch {
      // Storage blocked: the page still switches.
    }
  }
  window.dispatchEvent(new CustomEvent<ThemeChangeDetail>(THEME_CHANGE_EVENT, { detail: { theme, storageKey, mode: mode ?? readMode(storageKey) } }));
}

let busy = false;
/** Runs `commit` inside a view transition that reveals the new page as a circle from `origin`. */
function reveal(commit: () => void, duration: number, origin?: { x: number; y: number }) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } };
  if (busy) return;
  if (!doc.startViewTransition || reducedMotion()) {
    commit();
    return;
  }
  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  busy = true;
  const transition = doc.startViewTransition.call(document, commit);
  const root = document.documentElement;
  transition.ready
    .then(() => {
      // Script animations outrank the browser's default cross-fade: hold both snapshots opaque and
      // unblended, and grow the new one as a circle.
      const timing = { duration, easing: "cubic-bezier(0.22,1,0.36,1)" };
      for (const pseudoElement of ["::view-transition-old(root)", "::view-transition-new(root)"]) {
        root.animate({ opacity: [1, 1], mixBlendMode: ["normal", "normal"] }, { ...timing, pseudoElement });
      }
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] }, { ...timing, pseudoElement: "::view-transition-new(root)" });
    })
    .catch(() => {});
  const done = () => (busy = false);
  transition.finished.then(done, done);
}

export type UseThemeOptions = {
  /** localStorage key, shared with the pre-paint theme script. Default "theme". */
  storageKey?: string;
  /** Reveal duration in ms. Default 420. */
  duration?: number;
  onThemeChange?: (theme: Theme) => void;
};

export type SetThemeOptions = { /** Viewport point the circle grows from. Default: the centre. */ origin?: { x: number; y: number } };

/**
 * Light, dark or system. `theme()` is the stored choice ("system" when nothing is stored),
 * `resolvedTheme()` the one on the page; both are `null` until mounted.
 */
export function useTheme(options: UseThemeOptions = {}) {
  const key = () => options.storageKey ?? "theme";
  const [theme, setMode] = createSignal<ThemeMode | null>(null);
  const [resolvedTheme, setResolved] = createSignal<Theme | null>(null);

  onSettled(() => {
    setMode(readMode(key()));
    setResolved(readTheme());
    const observer = new MutationObserver(() => setResolved(readTheme()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<ThemeChangeDetail>).detail;
      if (detail?.storageKey === key()) setMode(detail.mode ?? readMode(key()));
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key() && e.key !== null) return;
      const mode = readMode(key());
      setMode(mode);
      const next = mode === "system" ? systemTheme() : mode;
      if (next !== readTheme()) applyTheme(next, key(), null);
    };
    const query = window.matchMedia(DARK_QUERY);
    const onSystem = () => {
      if (readMode(key()) !== "system") return;
      const next = systemTheme();
      if (next !== readTheme()) applyTheme(next, key(), null);
    };
    window.addEventListener(THEME_CHANGE_EVENT, onChange);
    window.addEventListener("storage", onStorage);
    query.addEventListener("change", onSystem);
    return () => {
      observer.disconnect();
      window.removeEventListener(THEME_CHANGE_EVENT, onChange);
      window.removeEventListener("storage", onStorage);
      query.removeEventListener("change", onSystem);
    };
  });

  function setTheme(mode: ThemeMode, { origin }: SetThemeOptions = {}) {
    const next = mode === "system" ? systemTheme() : mode;
    const commit = () => {
      setMode(mode);
      setResolved(next);
      applyTheme(next, key(), mode);
      options.onThemeChange?.(next);
    };
    if (next === readTheme()) commit();
    else reveal(commit, options.duration ?? 420, origin);
  }

  return { theme, resolvedTheme, setTheme };
}

const NEXT_MODE: Record<ThemeMode, ThemeMode> = { light: "dark", dark: "system", system: "light" };
const MODE_LABEL: Record<ThemeMode, string> = { light: "Light", dark: "Dark", system: "System" };

function originOf(event: MouseEvent) {
  if (event.detail !== 0) return { x: event.clientX, y: event.clientY };
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

/**
 * The icon turns and blurs into the next one; a plain fade under reduced motion.
 * Returns the ref; call it while rendering, since a ref callback cannot create effects.
 */
function iconIn() {
  let el: HTMLElement | undefined;
  onSettled(() => {
    if (!el) return;
    const a = reducedMotion()
      ? animate(el, { opacity: [0, 1] }, FADE_REDUCED)
      : animate(el, { opacity: [0, 1], rotate: [-90, 0], scale: [0.25, 1], filter: ["blur(4px)", "blur(0px)"] }, { duration: DURATION.standard, ease: EASE_OUT });
    return () => a.stop();
  });
  return (node: HTMLElement) => {
    el = node;
  };
}

export type ThemeToggleProps = Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "onClick"> &
  UseThemeOptions & {
    /** Icon size in px. Default 16. */
    iconSize?: number;
    /** "raised" (default): round card button. "ghost": 28px toolbar button. */
    variant?: "raised" | "ghost";
    /** "binary" (default) flips light and dark. "tri" cycles light, dark and system. */
    modes?: "binary" | "tri";
  };

/** Light / dark button with a circular reveal from the click point. */
export function ThemeToggle(props: ThemeToggleProps) {
  const labels = useLabels("themeToggle");
  const rest = omit(props, "class", "storageKey", "duration", "onThemeChange", "iconSize", "variant", "modes", "aria-label");
  const t = useTheme(props);
  const tri = () => props.modes === "tri";
  const shown = () => (tri() ? t.theme() : t.resolvedTheme());
  const next = (): ThemeMode => {
    const mode = t.theme();
    return tri() && mode ? NEXT_MODE[mode] : t.resolvedTheme() === "dark" ? "light" : "dark";
  };
  const label = () => {
    const s = shown();
    if (s === null) return labels().toggle;
    if (tri()) return labels().current(labels()[s], labels()[next()]);
    return s === "dark" ? labels().toLight : labels().toDark;
  };
  // The first icon appears without animation; later ones turn in.
  let first = true;
  return (
    <WithTooltip
      type="button"
      tip={props["aria-label"] ?? label()}
      data-slot="theme-toggle"
      data-mode={tri() ? (t.theme() ?? undefined) : undefined}
      aria-label={props["aria-label"] ?? label()}
      onClick={(e) => t.setTheme(next(), { origin: originOf(e) })}
      class={cn(
        "relative inline-flex shrink-0 cursor-pointer items-center justify-center overflow-hidden transition-[box-shadow,background-color] duration-instant ease-out outline-none select-none focus-key:focus-border disabled:pointer-events-none disabled:opacity-50",
        props.variant === "ghost"
          ? "size-7 rounded-lg text-foreground hover:bg-secondary [&_svg]:opacity-80"
          : "size-8 rounded-control border border-border bg-card text-secondary-foreground shadow-raised hover:bg-accent hover:border-border-strong hover:shadow-raised-hover",
        props.class,
      )}
      {...rest}
    >
      <Show when={shown()} keyed fallback={<span class="size-4" />}>
        {(s) => {
          const skip = first;
          first = false;
          return (
            <span ref={skip ? undefined : iconIn()} class="flex items-center justify-center">
              {s === "system" ? <MonitorIcon size={props.iconSize ?? 16} /> : s === "dark" ? <MoonIcon size={props.iconSize ?? 16} /> : <SunIcon size={props.iconSize ?? 16} />}
            </span>
          );
        }}
      </Show>
    </WithTooltip>
  );
}

export type ThemeSwitchProps = UseThemeOptions & {
  /** "binary" (default) shows light and dark; "tri" adds system. */
  modes?: "binary" | "tri";
  size?: "xs" | "sm" | "default" | "lg";
  class?: string;
  "aria-label"?: string;
};

/**
 * Segmented light / dark (/ system) switch with a thumb that slides to the current mode. Same storage,
 * events and reveal as ThemeToggle, so the two stay in sync.
 */
export function ThemeSwitch(props: ThemeSwitchProps) {
  const labels = useLabels("themeToggle");
  const t = useTheme(props);
  const current = () => (props.modes === "tri" ? t.theme() : t.resolvedTheme()) ?? ("" as ThemeMode);
  let origin: { x: number; y: number } | undefined;
  return (
    <div
      data-slot="theme-switch"
      class="contents"
      onClick={(e) => {
        const button = (e.target as HTMLElement).closest("button");
        if (!button) return;
        const rect = button.getBoundingClientRect();
        origin = e.detail === 0 ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : { x: e.clientX, y: e.clientY };
      }}
    >
      <SegmentedControl<ThemeMode>
        ariaLabel={props["aria-label"] ?? labels().theme}
        size={props.size ?? "sm"}
        class={props.class}
        value={current()}
        onChange={(mode) => queueMicrotask(() => t.setTheme(mode, { origin }))}
        options={[
          { value: "light", label: <SunIcon size={14} />, ariaLabel: "Light" },
          { value: "dark", label: <MoonIcon size={14} />, ariaLabel: "Dark" },
          ...(props.modes === "tri" ? [{ value: "system" as const, label: <MonitorIcon size={14} />, ariaLabel: "System" }] : []),
        ]}
      />
    </div>
  );
}
