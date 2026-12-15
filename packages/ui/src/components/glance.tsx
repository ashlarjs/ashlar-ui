import type { JSX } from "@solidjs/web";
import { children as resolveChildren, createContext, createEffect, createMemo, createSignal, omit, onCleanup, onSettled, Show, untrack, useContext } from "solid-js";
import { animate } from "motion";
import { CodeBlock, registerCodeBlockGlanceHandler } from "./code-block";
import { Dialog } from "./dialog";
import { Tooltip, TooltipContent, TooltipKbd, TooltipProvider, TooltipTrigger } from "./tooltip";
import {
  CheckIcon,
  CodeIcon,
  CopyIcon,
  ExternalLinkIcon,
  EyeIcon,
  FileTextIcon,
  GlobeIcon,
  LinkIcon,
  MaximizeIcon,
  RefreshIcon,
  XIcon,
} from "../icons";
import { backdropMotion, DURATION, EASE_DRAWER, EASE_OUT, FADE_REDUCED, reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";

/*
 * Glance: a transient, origin-anchored quick-peek window inspired by Zen Browser.
 *
 * Open any link or SolidJS view over the current page without losing scroll position or app state:
 * Option/Alt + Click a link inside <GlanceProvider>, use <GlanceLink>, or render <Glance> directly.
 * On desktop a floating action rail sits just outside the top-end corner (Close, Expand to full
 * page, Open in new tab, Copy link); on narrow screens the same actions tuck into the top bar.
 */

export type GlanceModifier = "alt" | "shift" | "meta" | "ctrl" | "click";
export type GlanceSize = "md" | "lg" | "xl";
export type GlanceMode = "window" | "sheet";

export type GlanceOrigin = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export type GlanceLabels = {
  close?: string;
  expand?: string;
  openInNewTab?: string;
  copyLink?: string;
  copyCode?: string;
  copied?: string;
  reload?: string;
  preview?: string;
};

export type GlanceTarget = {
  /** Destination URL. Used for iframe preview (when `render` is omitted), Expand, Open in new tab and Copy link. */
  href?: string;
  /** Optional embed URL when the iframe should load a different URL than `href` (e.g. `?glance=1`). */
  embedHref?: string;
  /** Title displayed in the top context bar and dialog accessible name. */
  title?: string;
  /** Optional secondary label shown beside the title (defaults to host/path derived from `href`). */
  subtitle?: string;
  /** Custom SolidJS content renderer. When provided, Glance renders it directly instead of an iframe. */
  render?: () => JSX.Element;
  /** Code mode: render syntax-highlighted source code directly inside Glance with virtualized scrolling and a Copy code rail action. */
  code?: string;
  /** Language for code mode syntax highlighting (`tsx`, `css`, `ts`, …). */
  language?: string;
  /** Show line numbers in code mode. Default `true`. */
  lineNumbers?: boolean;
  /** Trigger element rect in viewport coordinates so the window expands from and contracts toward it. */
  origin?: GlanceOrigin | null;
  /** Live trigger/source element (e.g. a card or CodeBlock) so open & close zoom from/back into its current rect. */
  originEl?: () => HTMLElement | undefined;
  /** Extra buttons appended to the floating action rail. */
  actions?: () => JSX.Element;
  /** Custom iframe `sandbox` attribute. */
  sandbox?: string;
};

export type GlanceProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  href?: string;
  embedHref?: string;
  title?: string;
  subtitle?: string;
  origin?: GlanceOrigin | null;
  /** Live trigger/source element so open & close zoom from/back into its current rect. */
  originEl?: () => HTMLElement | undefined;
  children?: JSX.Element;
  /** Lazy content renderer (alternative to `children`; only runs while Glance is open). */
  render?: () => JSX.Element;
  /** Code mode: render syntax-highlighted source code directly inside Glance with virtualized scrolling and a Copy code rail action. */
  code?: string;
  /** Language for code mode syntax highlighting (`tsx`, `css`, `ts`, …). */
  language?: string;
  /** Show line numbers in code mode. Default `true`. */
  lineNumbers?: boolean;
  /** Called when the user promotes Glance to a full page (Expand button or Cmd/Ctrl+Enter). */
  onExpand?: () => void;
  /** Extra buttons appended to the floating action rail. */
  actions?: JSX.Element;
  /** Presentation mode: `"window"` (centered floating window with outer rail, default) or `"sheet"` (rises from the bottom and sinks back down on close). */
  mode?: GlanceMode;
  /** Window width preset: `md` 52rem, `lg` 64rem (default), `xl` 76rem. */
  size?: GlanceSize;
  /** Show the compact top context bar. Default `true`. */
  showBar?: boolean;
  /** Custom iframe `sandbox` attribute. */
  sandbox?: string;
  /** Localized accessible labels. */
  labels?: GlanceLabels;
  class?: string;
};

export type GlanceContextValue = {
  open: (target: GlanceTarget) => void;
  close: () => void;
  expand: () => void;
  current: () => GlanceTarget | null;
  isOpen: () => boolean;
  modifier: () => GlanceModifier;
};

const GlanceContext = createContext<GlanceContextValue | null>(null);

/** Access the nearest `<GlanceProvider>` to open, close or promote a Glance window imperatively. */
export function useGlance(): GlanceContextValue {
  const ctx = useContext(GlanceContext);
  if (!ctx) throw new Error("useGlance must be used inside <GlanceProvider>");
  return ctx;
}

const DialogShell = Dialog.Content as unknown as (
  props: JSX.HTMLAttributes<HTMLDivElement> & { "data-size"?: GlanceSize },
) => JSX.Element;
const DialogScrim = Dialog.Overlay as unknown as (props: JSX.HTMLAttributes<HTMLDivElement>) => JSX.Element;

// Morph motion constants: 12-step uniform-scale FLIP + clip-path inset.
const MORPH_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";
const MORPH_OPEN_MS = 460;
const MORPH_CLOSE_MS = 380;
const MORPH_STEPS = 12;

function onScreenRect(el: HTMLElement | null | undefined): DOMRect | null {
  if (!el || !el.isConnected) return null;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth ? r : null;
}

/**
 * 12-step FLIP + clip-path morph: uniform `scale(s)` with
 * `transform-origin: 0 0` + compensated `clip-path: inset(...) round ...px` so all four edges
 * and border-radius interpolate linearly from `from` to `to` without squishing content.
 */
function morphKeyframes(from: GlanceOrigin, to: GlanceOrigin, rFrom: number, rTo: number): Keyframe[] {
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const s0 = Math.max(0.08, Math.min(1, from.width / to.width));
  const frames: Keyframe[] = [];
  for (let i = 0; i <= MORPH_STEPS; i++) {
    const t = i / MORPH_STEPS;
    const s = lerp(s0, 1, t);
    const left = lerp(from.left, to.left, t);
    const top = lerp(from.top, to.top, t);
    const right = lerp(from.left + from.width, to.left + to.width, t);
    const bottom = lerp(from.top + from.height, to.top + to.height, t);
    const insetRight = Math.max(0, to.width - (right - left) / s);
    const insetBottom = Math.max(0, to.height - (bottom - top) / s);
    const radius = lerp(rFrom, rTo, t) / s;
    frames.push({
      offset: t,
      transform: `translate(${left - to.left}px, ${top - to.top}px) scale(${s})`,
      clipPath: `inset(0px ${insetRight}px ${insetBottom}px 0px round ${radius}px)`,
    });
  }
  return frames;
}

const SIZE_CLASS: Record<GlanceSize, string> = {
  md: "max-w-[52rem]",
  lg: "max-w-[64rem]",
  xl: "max-w-[76rem]",
};

const RAIL_BUTTON =
  "grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-popover/95 text-muted-foreground shadow-surface backdrop-blur-md outline-none transition-[background-color,color,transform] duration-instant hover:bg-popover hover:text-foreground active:scale-94 focus-key:focus-border motion-reduce:transition-none";

const BAR_BUTTON =
  "grid size-7 shrink-0 cursor-pointer place-items-center rounded-control text-muted-foreground outline-none transition-colors duration-instant hover:bg-secondary hover:text-foreground active:scale-94 focus-key:focus-border motion-reduce:transition-none";

function matchesModifier(e: MouseEvent, modifier: GlanceModifier): boolean {
  if (e.button !== 0) return false;
  switch (modifier) {
    case "click":
      return !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
    case "alt":
      return e.altKey && !e.metaKey && !e.ctrlKey && !e.shiftKey;
    case "shift":
      return e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey;
    case "meta":
      return e.metaKey && !e.altKey && !e.ctrlKey && !e.shiftKey;
    case "ctrl":
      return e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey;
  }
}

function formatHref(href: string | undefined): { label: string; external: boolean } {
  if (!href) return { label: "", external: false };
  try {
    const base = typeof window !== "undefined" ? window.location.href : "https://example.com";
    const parsed = new URL(href, base);
    const sameOrigin = typeof window !== "undefined" && parsed.origin === window.location.origin;
    const path = `${parsed.pathname}${parsed.search}${parsed.hash}`;
    if (sameOrigin) return { label: path || "/", external: false };
    return { label: `${parsed.host}${path === "/" ? "" : path}`, external: true };
  } catch {
    return { label: href, external: false };
  }
}

function defaultMatch(anchor: HTMLAnchorElement, url: URL): boolean {
  if (anchor.hasAttribute("download") || anchor.dataset.glanceIgnore !== undefined) return false;
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  if (typeof window === "undefined") return false;
  // Same page hash jumps should scroll, not open Glance.
  if (url.origin === window.location.origin && url.pathname === window.location.pathname && url.search === window.location.search && url.hash) {
    return false;
  }
  return url.origin === window.location.origin;
}

function originOffset(shell: HTMLElement, origin: GlanceOrigin | null | undefined): { dx: number; dy: number } {
  if (!origin) return { dx: 0, dy: 20 };
  const box = shell.getBoundingClientRect();
  if (!box.width || !box.height) return { dx: 0, dy: 20 };
  const cx = box.left + box.width / 2;
  const cy = box.top + box.height / 2;
  const ox = origin.left + origin.width / 2;
  const oy = origin.top + origin.height / 2;
  const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));
  return {
    dx: clamp((ox - cx) * 0.65, 420),
    dy: clamp((oy - cy) * 0.65, 320),
  };
}

function isMacPlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
}

/**
 * Standalone Glance overlay. Renders custom `children` directly, or embeds `href` in a framed
 * preview with a context bar, loading indicator and Zen Browser-style floating outer action rail.
 */
export function Glance(props: GlanceProps) {
  let contentEl: HTMLDivElement | undefined;
  let scrimEl: HTMLDivElement | undefined;
  let railEl: HTMLDivElement | undefined;
  let iframeEl: HTMLIFrameElement | undefined;
  let promoteExit = false;
  let lastOrigin: GlanceOrigin | null = null;
  let activeAnim: Animation | null = null;

  const [reloadCount, setReloadCount] = createSignal(0);
  const [loadedSrc, setLoadedSrc] = createSignal<string | null>(null, { ownedWrite: true });
  const [copied, setCopied] = createSignal(false, { ownedWrite: true });
  let copyTimer: number | undefined;
  onCleanup(() => clearTimeout(copyTimer));

  const labels = createMemo(() => ({
    close: props.labels?.close ?? "Close glance",
    expand: props.labels?.expand ?? "Expand to full page",
    openInNewTab: props.labels?.openInNewTab ?? "Open in new tab",
    copyLink: props.labels?.copyLink ?? "Copy link",
    copyCode: props.labels?.copyCode ?? "Copy code",
    copied: props.labels?.copied ?? "Copied",
    reload: props.labels?.reload ?? "Reload preview",
    preview: props.labels?.preview ?? "Quick preview",
  }));

  const hrefInfo = createMemo(() => formatHref(props.href));
  const iframeSrc = createMemo(() => {
    const raw = props.embedHref ?? props.href;
    if (!raw) return "";
    const n = reloadCount();
    return n > 0 ? `${raw}${raw.includes("?") ? "&" : "?"}_glance_r=${n}` : raw;
  });
  const resolvedChildren = resolveChildren(() => props.children);
  const isCodeMode = createMemo(() => props.code !== undefined);
  const isIframeMode = createMemo(() => !isCodeMode() && !props.render && resolvedChildren() == null && Boolean(props.embedHref ?? props.href));
  const loading = () => isIframeMode() && Boolean(iframeSrc()) && loadedSrc() !== iframeSrc();
  const codeLineCount = createMemo(() => (props.code ? props.code.replace(/\n$/, "").split("\n").length : 0));
  const displayTitle = () => props.title || hrefInfo().label || (isCodeMode() ? props.language || "Code" : labels().preview);
  const displaySubtitle = () =>
    props.subtitle ??
    (isCodeMode()
      ? `${codeLineCount()} lines${props.language ? ` · ${props.language}` : ""}`
      : props.title && hrefInfo().label
        ? hrefInfo().label
        : "");
  const canExpand = () => Boolean(props.onExpand || props.href);
  const expandShortcut = () => (isMacPlatform() ? "⌘↵" : "Ctrl↵");

  const copyText = async (value: string) => {
    try {
      await navigator.clipboard?.writeText(value);
      setCopied(true);
      window.clearTimeout(copyTimer);
      copyTimer = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable (e.g. non-secure context or denied permission).
    }
  };

  const copyHref = () => {
    if (!props.href) return;
    const absolute = typeof window !== "undefined" ? new URL(props.href, window.location.href).href : props.href;
    void copyText(absolute);
  };

  const copyCode = () => {
    if (props.code === undefined) return;
    void copyText(props.code.replace(/\n$/, ""));
  };

  const handleExpand = () => {
    if (!canExpand()) return;
    promoteExit = true;
    if (props.onExpand) {
      props.onExpand();
    } else if (props.href && typeof window !== "undefined") {
      props.onOpenChange(false);
      window.location.assign(props.href);
    }
  };

  const handleOpenNewTab = () => {
    if (!props.href || typeof window === "undefined") return;
    window.open(props.href, "_blank", "noopener,noreferrer");
  };

  const isSheet = () => props.mode === "sheet";

  function resolveOrigin(): { rect: GlanceOrigin | null; radius: number } {
    const node = untrack(() => props.originEl?.());
    const live = onScreenRect(node);
    if (live) {
      return {
        rect: { left: live.left, top: live.top, width: live.width, height: live.height },
        radius: (node && parseFloat(getComputedStyle(node).borderTopLeftRadius)) || 12,
      };
    }
    const fallback = untrack(() => props.origin ?? null);
    return { rect: fallback, radius: 12 };
  }

  function runOpen(el: HTMLDivElement) {
    promoteExit = false;
    activeAnim?.cancel();
    activeAnim = null;
    if (railEl) railEl.style.opacity = "";
    if (reducedMotion()) {
      el.style.visibility = "";
      animate(el, { opacity: [0, 1] }, FADE_REDUCED);
      scrimEl?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, easing: "ease-out", fill: "forwards" });
      return;
    }
    scrimEl?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 300,
      easing: "ease-out",
      fill: "forwards",
    });
    if (isSheet()) {
      el.style.visibility = "";
      activeAnim = el.animate(
        [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }],
        { duration: MORPH_OPEN_MS, easing: MORPH_EASE },
      );
      return;
    }
    const { rect: from, radius: rFrom } = resolveOrigin();
    lastOrigin = from;
    const toRect = el.getBoundingClientRect();
    const to: GlanceOrigin = { left: toRect.left, top: toRect.top, width: toRect.width, height: toRect.height };
    const rTo = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 24;
    el.style.visibility = "";
    if (from && from.width > 0 && from.height > 0 && to.width > 0 && to.height > 0) {
      const frames = morphKeyframes(from, to, rFrom, rTo);
      const anim = el.animate(frames, { duration: MORPH_OPEN_MS, easing: MORPH_EASE, fill: "forwards" });
      activeAnim = anim;
      anim.finished.then(
        () => {
          if (activeAnim === anim) {
            anim.cancel();
            activeAnim = null;
          }
        },
        () => {},
      );
    } else {
      activeAnim = el.animate(
        [{ opacity: 0, transform: "scale(0.97)" }, { opacity: 1, transform: "none" }],
        { duration: 280, easing: MORPH_EASE },
      );
    }
    if (railEl) {
      railEl.animate(
        [{ opacity: 0, transform: "scale(0.9)" }, { opacity: 1, transform: "none" }],
        { duration: 320, delay: 180, easing: MORPH_EASE, fill: "backwards" },
      );
    }
  }

  // Enter & exit motion: 12-step uniform-scale FLIP + clip-path morph.
  createEffect(
    () => props.open,
    (isOpen) => {
      if (typeof window === "undefined") return;
      if (isOpen) {
        let live = true;
        const start = () => {
          if (!live || !contentEl) return;
          if (!contentEl.isConnected || !contentEl.getBoundingClientRect().width) {
            requestAnimationFrame(start);
            return;
          }
          runOpen(contentEl);
        };
        if (contentEl && contentEl.isConnected && contentEl.getBoundingClientRect().width) {
          runOpen(contentEl);
        } else {
          if (contentEl) contentEl.style.visibility = "hidden";
          const raf = requestAnimationFrame(start);
          return () => {
            live = false;
            cancelAnimationFrame(raf);
          };
        }
        return () => {
          live = false;
        };
      }
      if (!contentEl) return;
      if (railEl) {
        railEl.animate(
          [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.9)" }],
          { duration: 140, easing: "ease-out", fill: "forwards" },
        );
      }
      if (reducedMotion()) {
        activeAnim?.cancel();
        activeAnim = null;
        contentEl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: "ease-out", fill: "forwards" });
        scrimEl?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: "ease-out", fill: "forwards" });
        return;
      }
      scrimEl?.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: Math.round(MORPH_CLOSE_MS * 0.8),
        easing: "ease-in-out",
        fill: "forwards",
      });
      if (promoteExit) {
        activeAnim?.cancel();
        activeAnim = null;
        contentEl.animate(
          [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(1.03)" }],
          { duration: 180, easing: "ease-out", fill: "forwards" },
        );
        return;
      }
      if (isSheet()) {
        activeAnim?.cancel();
        activeAnim = null;
        contentEl.animate(
          [{ transform: "translateY(0)" }, { transform: "translateY(100%)" }],
          { duration: 300, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" },
        );
        return;
      }
      // If closed mid-open, smoothly reverse the running morph right from its current frame.
      if (activeAnim) {
        const running = activeAnim;
        activeAnim = null;
        const ms = typeof running.currentTime === "number" && running.currentTime > 0 ? running.currentTime : MORPH_CLOSE_MS;
        running.reverse();
        contentEl.animate(
          [{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }],
          { duration: ms, fill: "forwards" },
        );
        return;
      }
      const { rect: liveTo, radius: rTo } = resolveOrigin();
      const target = liveTo ?? lastOrigin;
      const fromRect = contentEl.getBoundingClientRect();
      const from: GlanceOrigin = { left: fromRect.left, top: fromRect.top, width: fromRect.width, height: fromRect.height };
      const rFrom = parseFloat(getComputedStyle(contentEl).borderTopLeftRadius) || 24;
      if (target && target.width > 0 && target.height > 0 && from.width > 0 && from.height > 0) {
        const frames = morphKeyframes(target, from, rTo, rFrom)
          .reverse()
          .map((f) => ({ ...f, offset: 1 - (f.offset ?? 0) }));
        contentEl.animate(frames, { duration: MORPH_CLOSE_MS, easing: MORPH_EASE, fill: "forwards" });
        contentEl.animate(
          [{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }],
          { duration: MORPH_CLOSE_MS, fill: "forwards" },
        );
      } else {
        contentEl.animate(
          [{ opacity: 1 }, { opacity: 0 }],
          { duration: 240, easing: "ease-out", fill: "forwards" },
        );
      }
    },
  );

  // Cmd/Ctrl + Enter expands the open Glance into a full page visit.
  createEffect(
    () => props.open,
    (isOpen) => {
      if (!isOpen || typeof window === "undefined") return;
      const onKeyDown = (e: KeyboardEvent) => {
        if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && canExpand()) {
          e.preventDefault();
          handleExpand();
        }
      };
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    },
  );

  // Forward Esc and Cmd/Ctrl+Enter from same-origin iframes so focus inside the preview still responds.
  let detachIframeKeys: (() => void) | undefined;
  onCleanup(() => detachIframeKeys?.());
  const attachIframeKeys = (frame: HTMLIFrameElement) => {
    detachIframeKeys?.();
    detachIframeKeys = undefined;
    try {
      const win = frame.contentWindow;
      if (!win) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          e.preventDefault();
          props.onOpenChange(false);
        } else if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && canExpand()) {
          e.preventDefault();
          handleExpand();
        }
      };
      win.addEventListener("keydown", onKey);
      detachIframeKeys = () => {
        try {
          win.removeEventListener("keydown", onKey);
        } catch {
          // Frame navigated away.
        }
      };
    } catch {
      // Cross-origin iframe: cannot access contentWindow.
    }
  };

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <Dialog.Portal>
        <DialogScrim
          ref={(el: HTMLDivElement) => (scrimEl = el)}
          data-slot="glance-backdrop"
          class="fixed inset-0 z-50 bg-[rgba(6,8,12,0.42)] backdrop-blur-[28px] backdrop-saturate-[1.35]"
        />
        <div
          data-slot="glance-viewport"
          class={cn(
            "pointer-events-none fixed inset-0 z-50 flex justify-center",
            isSheet() ? "items-end px-2 pt-6 sm:px-6 sm:pt-10" : "items-center p-3 sm:p-6 md:p-8",
          )}
        >
          <DialogShell
            data-slot="glance-shell"
            data-size={props.size ?? "lg"}
            class={cn(
              "pointer-events-none relative flex w-full max-w-full items-start justify-center outline-none",
              isSheet() ? "h-full" : "h-[min(86svh,56rem)]",
              SIZE_CLASS[props.size ?? "lg"],
            )}
          >
            <div
              ref={(el: HTMLDivElement) => (contentEl = el)}
              data-slot="glance-content"
              class={cn(
                "pointer-events-auto relative flex h-full min-w-0 flex-1 origin-top-left flex-col overflow-hidden bg-popover text-popover-foreground shadow-xl will-change-transform",
                isSheet() ? "rounded-t-3xl border border-b-0 border-border" : "frame-3xl",
                props.class,
              )}
            >
              <Show
                when={props.showBar !== false}
                fallback={<Dialog.Title class="sr-only">{displayTitle()}</Dialog.Title>}
              >
                <header
                  data-slot="glance-bar"
                  class="relative flex h-10 shrink-0 items-center gap-2 border-b border-border-subtle bg-card/85 ps-3.5 pe-2 text-ui"
                >
                  <span aria-hidden="true" class="grid size-4 shrink-0 place-items-center text-muted-foreground">
                    <Show
                      when={isCodeMode()}
                      fallback={
                        <Show when={hrefInfo().external} fallback={<FileTextIcon class="size-3.5" />}>
                          <GlobeIcon class="size-3.5" />
                        </Show>
                      }
                    >
                      <CodeIcon class="size-3.5" />
                    </Show>
                  </span>
                  <Dialog.Title class="min-w-0 truncate font-medium text-foreground">
                    {displayTitle()}
                  </Dialog.Title>
                  <Show when={displaySubtitle()}>
                    <span class="hidden min-w-0 truncate font-mono text-ui-xs text-muted-foreground sm:inline-block">
                      {displaySubtitle()}
                    </span>
                  </Show>
                  <div class="ms-auto flex shrink-0 items-center gap-0.5">
                    <Show when={isIframeMode()}>
                      <button
                        type="button"
                        data-slot="glance-reload"
                        aria-label={labels().reload}
                        onClick={() => setReloadCount((c) => c + 1)}
                        class={BAR_BUTTON}
                      >
                        <RefreshIcon class={cn("size-3.5", loading() && "animate-spin")} />
                      </button>
                    </Show>
                    {/* Compact inline actions below md where the outer floating rail hides. */}
                    <div class="flex items-center gap-0.5 md:hidden">
                      <Show when={isCodeMode()}>
                        <button
                          type="button"
                          aria-label={copied() ? labels().copied : labels().copyCode}
                          onClick={copyCode}
                          class={cn(BAR_BUTTON, copied() && "text-success-text")}
                        >
                          <Show when={copied()} fallback={<CopyIcon class="size-3.5" />}>
                            <CheckIcon class="size-3.5" />
                          </Show>
                        </button>
                      </Show>
                      <Show when={props.href}>
                        <button
                          type="button"
                          aria-label={copied() ? labels().copied : labels().copyLink}
                          onClick={copyHref}
                          class={cn(BAR_BUTTON, copied() && "text-success-text")}
                        >
                          <Show when={copied()} fallback={<LinkIcon class="size-3.5" />}>
                            <CheckIcon class="size-3.5" />
                          </Show>
                        </button>
                        <button
                          type="button"
                          aria-label={labels().openInNewTab}
                          onClick={handleOpenNewTab}
                          class={BAR_BUTTON}
                        >
                          <ExternalLinkIcon class="size-3.5" />
                        </button>
                      </Show>
                      <Show when={canExpand()}>
                        <button
                          type="button"
                          aria-label={labels().expand}
                          onClick={handleExpand}
                          class={BAR_BUTTON}
                        >
                          <MaximizeIcon class="size-3.5" />
                        </button>
                      </Show>
                      <Dialog.CloseButton aria-label={labels().close} class={BAR_BUTTON}>
                        <XIcon class="size-3.5" />
                      </Dialog.CloseButton>
                    </div>
                  </div>
                  <Show when={loading()}>
                    <span
                      aria-hidden="true"
                      data-slot="glance-progress"
                      class="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 animate-sheen sheen"
                    />
                  </Show>
                </header>
              </Show>

              <div
                data-slot="glance-body"
                class={cn(
                  "relative min-h-0 flex-1 bg-background",
                  isCodeMode() ? "overflow-hidden" : "overflow-auto",
                )}
              >
                <Show
                  when={isCodeMode()}
                  fallback={
                    <Show
                      when={isIframeMode()}
                      fallback={props.render ? props.render() : resolvedChildren()}
                    >
                      <iframe
                        ref={(el) => (iframeEl = el)}
                        data-slot="glance-frame"
                        src={iframeSrc()}
                        title={displayTitle()}
                        sandbox={props.sandbox ?? "allow-same-origin allow-scripts allow-forms allow-popups"}
                        onLoad={() => {
                          setLoadedSrc(iframeSrc());
                          if (iframeEl) {
                            attachIframeKeys(iframeEl);
                            try {
                              const root = iframeEl.contentDocument?.documentElement;
                              if (root) root.classList.toggle("dark", document.documentElement.classList.contains("dark"));
                            } catch {
                              // Cross-origin iframe.
                            }
                          }
                        }}
                        class="block size-full border-0 bg-background"
                      />
                    </Show>
                  }
                >
                  <CodeBlock
                    code={props.code}
                    language={props.language}
                    lineNumbers={props.lineNumbers ?? true}
                    showHeader={false}
                    copyable={false}
                    maxHeight="100%"
                    class="h-full rounded-none bg-transparent shadow-none dark:bg-transparent"
                  />
                </Show>
              </div>
            </div>

            {/* Zen Browser-style floating outer action rail on desktop, kept inside Dialog.Content for focus trap and screen readers. */}
            <div
              ref={(el) => (railEl = el)}
              data-slot="glance-rail"
              class="pointer-events-auto ms-3 hidden shrink-0 flex-col gap-1.5 pt-1 md:flex"
            >
              <TooltipProvider delay={240}>
                <Tooltip side="right">
                  <TooltipTrigger
                    as="button"
                    type="button"
                    data-slot="glance-close"
                    aria-label={labels().close}
                    onClick={() => props.onOpenChange(false)}
                    class={RAIL_BUTTON}
                  >
                    <XIcon class="size-4" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <span>{labels().close}</span>
                    <TooltipKbd>Esc</TooltipKbd>
                  </TooltipContent>
                </Tooltip>

                <Show when={canExpand()}>
                  <Tooltip side="right">
                    <TooltipTrigger
                      as="button"
                      type="button"
                      data-slot="glance-expand"
                      aria-label={labels().expand}
                      onClick={handleExpand}
                      class={RAIL_BUTTON}
                    >
                      <MaximizeIcon class="size-4" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <span>{labels().expand}</span>
                      <TooltipKbd>{expandShortcut()}</TooltipKbd>
                    </TooltipContent>
                  </Tooltip>
                </Show>

                <Show when={isCodeMode()}>
                  <Tooltip side="right">
                    <TooltipTrigger
                      as="button"
                      type="button"
                      data-slot="glance-copy-code"
                      aria-label={copied() ? labels().copied : labels().copyCode}
                      onClick={copyCode}
                      class={cn(RAIL_BUTTON, copied() && "text-success-text")}
                    >
                      <Show when={copied()} fallback={<CopyIcon class="size-4" />}>
                        <CheckIcon class="size-4" />
                      </Show>
                    </TooltipTrigger>
                    <TooltipContent>{copied() ? labels().copied : labels().copyCode}</TooltipContent>
                  </Tooltip>
                </Show>

                <Show when={props.href}>
                  <Tooltip side="right">
                    <TooltipTrigger
                      as="button"
                      type="button"
                      data-slot="glance-external"
                      aria-label={labels().openInNewTab}
                      onClick={handleOpenNewTab}
                      class={RAIL_BUTTON}
                    >
                      <ExternalLinkIcon class="size-4" />
                    </TooltipTrigger>
                    <TooltipContent>{labels().openInNewTab}</TooltipContent>
                  </Tooltip>

                  <Tooltip side="right">
                    <TooltipTrigger
                      as="button"
                      type="button"
                      data-slot="glance-copy"
                      aria-label={copied() ? labels().copied : labels().copyLink}
                      onClick={copyHref}
                      class={cn(RAIL_BUTTON, copied() && "text-success-text")}
                    >
                      <Show when={copied()} fallback={<LinkIcon class="size-4" />}>
                        <CheckIcon class="size-4" />
                      </Show>
                    </TooltipTrigger>
                    <TooltipContent>{copied() ? labels().copied : labels().copyLink}</TooltipContent>
                  </Tooltip>
                </Show>

                {props.actions}
              </TooltipProvider>
              <span class="sr-only" aria-live="polite">
                {copied() ? labels().copied : ""}
              </span>
            </div>
          </DialogShell>
        </div>
      </Dialog.Portal>
    </Dialog>
  );
}

export type GlanceProviderProps = {
  children: JSX.Element;
  /** Modifier key for glancing links (default `"alt"` — Option+Click on macOS, Alt+Click elsewhere). */
  modifier?: GlanceModifier;
  /** Intercept matching `<a>` clicks inside this provider when `modifier` is held. Default `true`. */
  intercept?: boolean;
  /** Filter which intercepted `<a>` links can open in Glance. Defaults to same-origin HTTP(S) links. */
  match?: (anchor: HTMLAnchorElement, url: URL) => boolean;
  /** Optional resolver to supply custom SolidJS content (`render`) or rewrite `embedHref`/`title`. */
  resolve?: (target: GlanceTarget) => GlanceTarget | undefined;
  /** Called when the user clicks Expand (promote Glance to full page). Defaults to `window.location.assign(href)`. */
  onExpand?: (target: GlanceTarget) => void;
  size?: GlanceSize;
  mode?: GlanceMode;
  showBar?: boolean;
  labels?: GlanceLabels;
  class?: string;
};

/**
 * Provides Glance across a page, docs layout or workspace. Intercepts modifier-clicks on matching
 * links automatically (default Option/Alt+Click) and exposes `useGlance()` for `<GlanceLink>` or
 * imperative triggers.
 */
export function GlanceProvider(props: GlanceProviderProps) {
  const [active, setActive] = createSignal<GlanceTarget | null>(null);
  const [open, setOpen] = createSignal(false);
  const modifier = () => props.modifier ?? "alt";

  const openGlance = (raw: GlanceTarget) => {
    const resolved = props.resolve?.(raw) ?? raw;
    setActive(resolved);
    setOpen(true);
  };

  const closeGlance = () => {
    setOpen(false);
  };

  const expandGlance = () => {
    const target = active();
    if (!target) return;
    setOpen(false);
    if (props.onExpand) {
      props.onExpand(target);
    } else if (target.href && typeof window !== "undefined") {
      window.location.assign(target.href);
    }
  };

  const handleCaptureClick = (e: MouseEvent) => {
    if (props.intercept === false || e.defaultPrevented) return;
    if (!matchesModifier(e, modifier())) return;
    const el = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
    if (!el || el.dataset.slot === "glance-link") return;
    let url: URL;
    try {
      url = new URL(el.href, window.location.href);
    } catch {
      return;
    }
    const ok = props.match ? props.match(el, url) : defaultMatch(el, url);
    if (!ok) return;
    e.preventDefault();
    e.stopPropagation();
    const rect = el.getBoundingClientRect();
    openGlance({
      href: url.origin === window.location.origin ? `${url.pathname}${url.search}${url.hash}` : url.href,
      title: el.getAttribute("data-glance-title") || el.textContent?.trim() || undefined,
      origin: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
      originEl: () => el,
    });
  };

  let wrapperEl: HTMLDivElement | undefined;
  onSettled(() => {
    const el = wrapperEl;
    if (!el) return;
    el.addEventListener("click", handleCaptureClick, true);
    const unregister = registerCodeBlockGlanceHandler((req) =>
      openGlance({
        title: req.title,
        code: req.code,
        language: req.language,
        lineNumbers: req.lineNumbers,
        originEl: req.originEl,
      }),
    );
    return () => {
      el.removeEventListener("click", handleCaptureClick, true);
      unregister();
    };
  });

  const ctx: GlanceContextValue = {
    open: openGlance,
    close: closeGlance,
    expand: expandGlance,
    current: active,
    isOpen: open,
    modifier,
  };

  return (
    <GlanceContext value={ctx}>
      <div
        ref={(el) => (wrapperEl = el)}
        data-slot="glance-provider"
        class={cn("contents", props.class)}
      >
        {props.children}
      </div>
      <Glance
        open={open()}
        onOpenChange={(next) => setOpen(next)}
        href={active()?.href}
        embedHref={active()?.embedHref}
        title={active()?.title}
        subtitle={active()?.subtitle}
        origin={active()?.origin}
        originEl={active()?.originEl}
        render={active()?.render}
        code={active()?.code}
        language={active()?.language}
        lineNumbers={active()?.lineNumbers}
        onExpand={active()?.href ? expandGlance : undefined}
        actions={active()?.actions?.()}
        sandbox={active()?.sandbox}
        size={props.size}
        mode={props.mode}
        showBar={props.showBar}
        labels={props.labels}
      />
    </GlanceContext>
  );
}

export type GlanceLinkProps = Omit<JSX.AnchorHTMLAttributes<HTMLAnchorElement>, "onClick"> & {
  href: string;
  /** Title shown in Glance's top bar (falls back to link text). */
  glanceTitle?: string;
  /** Secondary label shown beside the title in Glance's top bar. */
  glanceSubtitle?: string;
  /** Optional custom SolidJS renderer for this link's Glance content. */
  render?: () => JSX.Element;
  /** Trigger gesture: `"click"` peeks on single click, or a modifier key (defaults to provider's modifier). */
  trigger?: GlanceModifier;
  /** Show a subtle inline eye icon cue. Defaults to `true` when `trigger="click"`, `false` otherwise. */
  cue?: boolean;
  onClick?: (e: MouseEvent) => void;
};

/**
 * A link that opens inside the nearest `<GlanceProvider>` when activated with its trigger gesture
 * (default: Option/Alt+Click, or single click with `trigger="click"`). Regular clicks navigate normally.
 */
export function GlanceLink(props: GlanceLinkProps) {
  const ctx = useContext(GlanceContext);
  const rest = omit(props, "class", "children", "glanceTitle", "glanceSubtitle", "render", "trigger", "cue", "onClick");
  const trigger = () => props.trigger ?? ctx?.modifier() ?? "alt";
  const showCue = () => props.cue ?? trigger() === "click";

  const handleClick = (e: MouseEvent) => {
    props.onClick?.(e);
    if (e.defaultPrevented || !ctx) return;
    if (!matchesModifier(e, trigger())) return;
    e.preventDefault();
    e.stopPropagation();
    const el = e.currentTarget as HTMLAnchorElement;
    const rect = el.getBoundingClientRect();
    ctx.open({
      href: props.href,
      title: props.glanceTitle || el.textContent?.trim() || undefined,
      subtitle: props.glanceSubtitle,
      render: props.render,
      origin: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
    });
  };

  return (
    <a
      data-slot="glance-link"
      data-glance-trigger={trigger()}
      onClick={handleClick}
      class={cn(
        "group/glance-link inline-flex items-baseline gap-1 outline-none focus-key:focus-underline",
        props.class,
      )}
      {...rest}
    >
      {props.children}
      <Show when={showCue()}>
        <EyeIcon
          aria-hidden="true"
          class="size-3.5 shrink-0 self-center text-muted-foreground opacity-65 transition-opacity duration-instant group-hover/glance-link:opacity-100"
        />
      </Show>
    </a>
  );
}
