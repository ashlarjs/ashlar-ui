import type { JSX } from "@solidjs/web";
import { Show, createEffect, createSignal, omit, onSettled } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { ArrowRightIcon, XIcon } from "../icons";
import { cn } from "../lib/utils";

/*
 * A site-wide announcement bar above the app header. With `storageKey` the dismiss button writes
 * the key to localStorage, and the bar stays hidden on every later visit until the key changes.
 * `bannerScript(key)` in <head> records dismissed keys on <html> before paint, so other code can
 * read them early.
 * shortcut: a dismissed bar is removed right after hydration, so server-rendered pages can show it
 * for one frame; ship a page-level CSS rule on `data-banner-dismissed` if that frame matters.
 */

/** The attribute on <html> that lists dismissed banner keys, space separated. */
export const BANNER_DISMISSED_ATTRIBUTE = "data-banner-dismissed";

export const bannerVariants = cva(
  "relative flex min-h-10 items-center justify-center gap-2 py-2 text-center text-ui text-pretty [&_a:not([data-slot=banner-link])]:font-medium [&_a:not([data-slot=banner-link])]:underline [&_a:not([data-slot=banner-link])]:decoration-current/50 [&_a:not([data-slot=banner-link])]:underline-offset-2 [&_a:not([data-slot=banner-link])]:hover:decoration-current [&_code]:rounded-sm [&_code]:bg-current/12 [&_code]:px-1 [&_code]:py-px [&_code]:font-mono [&_code]:text-ui-sm",
  {
    variants: {
      tone: {
        primary: "bg-primary text-primary-foreground",
        neutral: "border-b border-shell-border bg-shell text-foreground",
        warning: "bg-warning text-warning-foreground",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

const dismissVariants = cva(
  "absolute end-2 top-1/2 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full transition-colors duration-quick outline-none after:absolute after:-inset-1 focus-visible:ring-2 pointer-coarse:after:-inset-2.5",
  {
    variants: {
      tone: {
        primary: "text-primary-foreground/80 hover:bg-primary-foreground/12 hover:text-primary-foreground focus-visible:ring-primary-foreground/70",
        neutral: "text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:ring-ring",
        warning: "text-warning-foreground/80 hover:bg-warning-foreground/12 hover:text-warning-foreground focus-visible:ring-warning-foreground/70",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

/** Inline script for <head> that records dismissed keys on <html> before first paint. */
export function bannerScript(storageKey: string | string[]) {
  const keys = JSON.stringify(Array.isArray(storageKey) ? storageKey : [storageKey]);
  return `(function(){try{var h=document.documentElement,a=${JSON.stringify(BANNER_DISMISSED_ATTRIBUTE)},k=${keys}.filter(function(k){return localStorage.getItem(k)!==null});if(k.length)h.setAttribute(a,((h.getAttribute(a)||"")+" "+k.join(" ")).trim())}catch(e){}})()`;
}

/** `bannerScript` as a <script> element, for the document head. */
export function BannerScript(props: { storageKey: string | string[]; nonce?: string }) {
  return <script nonce={props.nonce} innerHTML={bannerScript(props.storageKey)} />;
}

/** Whether a banner key was dismissed in this browser. */
export function isBannerDismissed(storageKey: string) {
  if (typeof window === "undefined") return false;
  try {
    if (window.localStorage.getItem(storageKey) !== null) return true;
  } catch {
    // Storage blocked: fall back to the attribute set this session.
  }
  const list = document.documentElement.getAttribute(BANNER_DISMISSED_ATTRIBUTE) ?? "";
  return list.split(/\s+/).includes(storageKey);
}

function markDismissed(storageKey: string) {
  try {
    window.localStorage.setItem(storageKey, "dismissed");
  } catch {
    // Private mode or storage blocked: the bar still closes for this page view.
  }
  const root = document.documentElement;
  const list = (root.getAttribute(BANNER_DISMISSED_ATTRIBUTE) ?? "").split(/\s+/).filter(Boolean);
  if (!list.includes(storageKey)) root.setAttribute(BANNER_DISMISSED_ATTRIBUTE, [...list, storageKey].join(" "));
}

/** Forgets a dismissal, so the bar with this key shows again on its next render. */
export function clearBannerDismissal(storageKey: string) {
  try {
    window.localStorage.removeItem(storageKey);
  } catch {
    // Storage blocked: only the attribute needs clearing.
  }
  const root = document.documentElement;
  const list = (root.getAttribute(BANNER_DISMISSED_ATTRIBUTE) ?? "").split(/\s+/).filter((k) => k && k !== storageKey);
  if (list.length) root.setAttribute(BANNER_DISMISSED_ATTRIBUTE, list.join(" "));
  else root.removeAttribute(BANNER_DISMISSED_ATTRIBUTE);
}

export type BannerProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> &
  VariantProps<typeof bannerVariants> & {
    /** The message. Inline links and code are styled; leave links out when `href` is set. */
    children?: JSX.Element;
    /** Makes the whole bar a link. */
    href?: string;
    /** Props for the whole-bar link, such as `target` or `rel`. */
    linkProps?: Omit<JSX.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "children">;
    /** localStorage key that remembers a dismissal. Change it (add a version) to show a new message. */
    storageKey?: string;
    /** Shows the dismiss button. Defaults to on when `storageKey` is set. */
    dismissible?: boolean;
    /** Accessible name of the dismiss button. Default "Dismiss announcement". */
    dismissLabel?: string;
    onDismiss?: () => void;
  };

/** An announcement bar for the top of a site, above the app header. */
export function Banner(props: BannerProps) {
  const rest = omit(props, "class", "tone", "href", "linkProps", "storageKey", "dismissible", "dismissLabel", "onDismiss", "children", "aria-label");
  const [state, setState] = createSignal<"shown" | "leaving" | "gone">("shown");
  const tone = () => props.tone ?? "primary";
  const dismissible = () => props.dismissible ?? props.storageKey != null;

  onSettled(() => {
    if (props.storageKey && isBannerDismissed(props.storageKey)) setState("gone");
  });

  // Fallback for when no transition runs (transitions off in the browser).
  createEffect(state, (s) => {
    if (s !== "leaving") return;
    const id = window.setTimeout(() => setState("gone"), 400);
    return () => window.clearTimeout(id);
  });

  const dismiss = () => {
    if (props.storageKey) markDismissed(props.storageKey);
    props.onDismiss?.();
    setState("leaving");
  };

  return (
    <Show when={state() !== "gone"}>
      <div
        role="region"
        aria-label={props["aria-label"] ?? "Announcement"}
        data-slot="banner"
        data-tone={tone()}
        data-banner-key={props.storageKey}
        data-leaving={state() === "leaving" ? "" : undefined}
        class={cn(
          "grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-standard ease-ash data-leaving:grid-rows-[0fr] data-leaving:opacity-0 motion-reduce:data-leaving:grid-rows-[1fr] print:hidden",
          props.class,
        )}
        onTransitionEnd={(e) => {
          if (e.target === e.currentTarget && e.propertyName === "opacity" && state() === "leaving") setState("gone");
        }}
        {...rest}
      >
        <div class="min-h-0 overflow-hidden">
          <div data-slot="banner-bar" class={cn(bannerVariants({ tone: tone() }), dismissible() ? "px-10" : "px-4")}>
            <Show when={props.href} fallback={<p class="m-0">{props.children}</p>}>
              <a
                data-slot="banner-link"
                href={props.href}
                {...props.linkProps}
                class={cn(
                  "inline-flex items-center gap-1.5 underline-offset-2 outline-none after:absolute after:inset-0 hover:underline focus-visible:after:ring-2 focus-visible:after:ring-current/60 focus-visible:after:ring-inset",
                  props.linkProps?.class,
                )}
              >
                <span>{props.children}</span>
                <ArrowRightIcon size={14} class="shrink-0 rtl:-scale-x-100" />
              </a>
            </Show>
            <Show when={dismissible()}>
              <button
                type="button"
                data-slot="banner-dismiss"
                aria-label={props.dismissLabel ?? "Dismiss announcement"}
                class={dismissVariants({ tone: tone() })}
                onClick={dismiss}
              >
                <XIcon size={14} />
              </button>
            </Show>
          </div>
        </div>
      </div>
    </Show>
  );
}
