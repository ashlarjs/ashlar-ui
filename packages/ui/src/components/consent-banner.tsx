import type { JSX } from "@solidjs/web";
import { Show, createSignal, omit, onCleanup, onSettled, type Accessor } from "solid-js";
import { BottomStackItem } from "./bottom-stack";
import { Button } from "./button";
import { cn } from "../lib/utils";
import { useLabels } from "./locale-provider";

/*
 * Asks once whether the site may use analytics or other optional storage. With `storageKey` the
 * answer is kept in localStorage ("accepted" or "declined") and the card stays hidden until the
 * key is cleared or changed (put a version in it). Read the answer anywhere with `readConsent` or
 * `useConsent`; `clearConsent` asks again.
 *
 * The card sits in the bottom stack: full width on phones, a card at the bottom end from `sm`.
 * Hidden on the server and until mounted, because the answer lives in the reader's browser.
 *
 * shortcut: `text` is plain text, not inline Markdown; pass `children` for links or emphasis.
 */

export type ConsentValue = "accepted" | "declined";

/** Fired on `window` when an answer is written or cleared; `detail` is `{ key, value }`. */
export const CONSENT_CHANGE_EVENT = "ashlar:consent";

// Answers for this page view when storage is blocked (private mode), so the card still closes.
const memory = new Map<string, ConsentValue>();

/** The stored answer for a key, or null when the reader has not answered. */
export function readConsent(storageKey: string): ConsentValue | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(storageKey);
    if (value === "accepted" || value === "declined") return value;
  } catch {
    // Storage blocked: fall back to this page view's answer.
  }
  return memory.get(storageKey) ?? null;
}

function notify(key: string, value: ConsentValue | null) {
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT, { detail: { key, value } }));
}

/** Stores an answer and tells every `useConsent` reader. */
export function writeConsent(storageKey: string, value: ConsentValue) {
  memory.set(storageKey, value);
  try {
    window.localStorage.setItem(storageKey, value);
  } catch {
    // Private mode or storage blocked: the answer holds for this page view.
  }
  notify(storageKey, value);
}

/** Forgets the answer, so the banner with this key asks again. */
export function clearConsent(storageKey: string) {
  memory.delete(storageKey);
  try {
    window.localStorage.removeItem(storageKey);
  } catch {
    // Storage blocked: only the page view's answer needed clearing.
  }
  notify(storageKey, null);
}

/** The answer for a key, kept current across components and tabs. `undefined` before mount. */
export function useConsent(storageKey: () => string): Accessor<ConsentValue | null | undefined> {
  const [value, setValue] = createSignal<ConsentValue | null | undefined>(undefined);
  onSettled(() => {
    const read = () => setValue(readConsent(storageKey()));
    read();
    window.addEventListener(CONSENT_CHANGE_EVENT, read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener(CONSENT_CHANGE_EVENT, read);
      window.removeEventListener("storage", read);
    };
  });
  return value;
}

const policyLink =
  "font-medium text-foreground underline decoration-border underline-offset-4 outline-none hover:decoration-foreground focus-key:focus-underline";

export type ConsentBannerProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The message. Overrides `text`. */
  children?: JSX.Element;
  /** The message as plain text. Defaults to an analytics question. */
  text?: string;
  /** Link to the privacy policy, shown after the message. */
  policyHref?: string;
  /**
   * localStorage key that keeps the answer. Without it the card shows on every page load until
   * answered, and `open` or your own storage decides when to render it.
   */
  storageKey?: string;
  /** Shows or hides the card yourself, ignoring the stored answer. */
  open?: boolean;
  onAccept?: () => void;
  onDecline?: () => void;
  /** Shows a Customize button, for a settings dialog of your own. */
  onCustomize?: () => void;
  /** `stack` (default) pins it in the bottom stack; `inline` renders it in place. */
  placement?: "stack" | "inline";
  /** Position in the bottom stack; higher sits closer to the bottom edge. Default 10. */
  order?: number;
};

/** A consent card for the bottom of the page, with Decline and Allow. */
export function ConsentBanner(props: ConsentBannerProps) {
  const labels = useLabels("consentBanner");
  const rest = omit(props, "children", "text", "policyHref", "storageKey", "open", "onAccept", "onDecline", "onCustomize", "placement", "order", "class");
  const stored = useConsent(() => props.storageKey ?? "");
  const [mounted, setMounted] = createSignal(false);
  const [answered, setAnswered] = createSignal(false);
  const [leaving, setLeaving] = createSignal(false);
  let leaveTimer: number | undefined;
  onSettled(() => {
    setMounted(true);
  });
  onCleanup(() => clearTimeout(leaveTimer));

  // With a key the stored answer decides, so a cleared key asks again.
  const waiting = () => {
    if (props.open !== undefined) return props.open;
    if (props.storageKey) return stored() === null;
    return !answered();
  };

  const answer = (value: ConsentValue) => {
    if (props.storageKey) writeConsent(props.storageKey, value);
    setAnswered(true);
    setLeaving(true);
    leaveTimer = window.setTimeout(() => setLeaving(false), 150);
    if (value === "accepted") props.onAccept?.();
    else props.onDecline?.();
  };

  const card = () => (
    <div
      role="region"
      aria-label={labels().label}
      data-slot="consent-banner"
      data-leaving={leaving() ? "" : undefined}
      class={cn(
        "flex w-full flex-col gap-3 rounded-2xl bg-popover text-popover-foreground shadow-surface p-4 text-popover-foreground sm:w-sm",
        "animate-in fade-in-0 slide-in-from-bottom-2 duration-standard ease-ash data-leaving:pointer-events-none data-leaving:animate-out data-leaving:fade-out-0 data-leaving:slide-out-to-top-2 data-leaving:duration-quick data-leaving:ease-exit motion-reduce:[--tw-enter-translate-y:0] motion-reduce:data-leaving:[--tw-exit-translate-y:0]",
        props.class,
      )}
      {...rest}
    >
      <p data-slot="consent-banner-text" class="m-0 text-ui text-pretty text-muted-foreground [&_strong]:font-medium [&_strong]:text-foreground">
        {props.children ?? props.text ?? labels().text}
        <Show when={props.policyHref}>
          {" "}
          <a data-slot="consent-banner-policy" href={props.policyHref} class={policyLink}>
            {labels().privacyPolicy}
          </a>
        </Show>
      </p>
      <div data-slot="consent-banner-actions" class="flex flex-wrap items-center justify-end gap-2">
        <Show when={props.onCustomize}>
          <Button variant="ghost" size="sm" class="me-auto" onClick={() => props.onCustomize?.()}>
            {labels().customize}
          </Button>
        </Show>
        <Button variant="secondary" size="sm" onClick={() => answer("declined")}>
          {labels().decline}
        </Button>
        <Button size="sm" onClick={() => answer("accepted")}>
          {labels().allow}
        </Button>
      </div>
    </div>
  );

  return (
    <Show when={mounted() && (waiting() || leaving())}>
      <Show when={props.placement !== "inline"} fallback={card()}>
        <BottomStackItem order={props.order ?? 10} class="self-stretch sm:self-end">
          {card()}
        </BottomStackItem>
      </Show>
    </Show>
  );
}
