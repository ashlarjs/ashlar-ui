import type { JSX } from "@solidjs/web";
import { For, Show, createMemo, createSignal, createUniqueId, flush, omit, untrack } from "solid-js";
import { animate } from "motion";
import { PinFilledIcon, PinIcon } from "../icons";
import { DURATION, EASE_OUT, reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";
import { WithTooltip } from "./tooltip";
import { useLabels } from "./locale-provider";

/*
 * A list with a "Pinned" section on top. Pinning an item glides it from its place into the pinned
 * group; unpinning glides it back to where it belongs among the rest. The other rows slide to close
 * or open the gap, so the eye can follow what moved.
 *
 *   <PinnedList items={chats} getLabel={(c) => c.name} defaultPinned={["ops"]}>
 *     {(chat, pin) => (
 *       <div class="flex items-center gap-2 px-3 py-2">
 *         <span class="flex-1">{chat.name}</span>
 *         <PinToggle pinned={pin.pinned} onClick={pin.toggle} label={chat.name} />
 *       </div>
 *     )}
 *   </PinnedList>
 *
 * Pinned items keep the order they were pinned in; the rest keep the order of `items`.
 * When the toggle that was used moves, focus moves with it, and each change is announced.
 */

export type PinState = {
  readonly pinned: boolean;
  toggle: () => void;
};

export type PinnedListProps<T extends { id: string }> = {
  items: readonly T[];
  /** Pinned ids, in pin order (controlled). */
  pinned?: readonly string[];
  defaultPinned?: readonly string[];
  onPinnedChange?: (pinned: string[]) => void;
  /** Readable name per item, for announcements. */
  getLabel?: (item: T) => string;
  /** Most items that can be pinned at once; pinning more is refused and announced. */
  maxPinned?: number;
  /** Section titles. Pass null to hide one. */
  pinnedTitle?: JSX.Element | null;
  restTitle?: JSX.Element | null;
  /** Shown in the pinned section when nothing is pinned. Default: the section is hidden. */
  pinnedEmpty?: JSX.Element;
  /** Accessible name for the whole list. */
  label?: string;
  class?: string;
  /** Classes for each row's wrapper (`li`). */
  itemClass?: string;
  children: (item: T, pin: PinState) => JSX.Element;
};

export function PinnedList<T extends { id: string }>(props: PinnedListProps<T>) {
  const labels = useLabels("pinnedList");
  const uid = createUniqueId();
  const [own, setOwn] = createSignal<string[]>(untrack(() => [...(props.defaultPinned ?? [])]), { ownedWrite: true });
  const [announcement, setAnnouncement] = createSignal("", { ownedWrite: true });
  const pinnedIds = createMemo(() => [...(props.pinned ?? own())]);
  let root!: HTMLDivElement;

  const byId = createMemo(() => new Map(props.items.map((i) => [i.id, i])));
  const pinnedItems = createMemo(() => pinnedIds().map((id) => byId().get(id)).filter((i): i is T => !!i));
  const restItems = createMemo(() => {
    const set = new Set(pinnedIds());
    return props.items.filter((i) => !set.has(i.id));
  });
  const labelOf = (id: string) => {
    const item = byId().get(id);
    return item ? (props.getLabel?.(item) ?? id) : id;
  };

  /** Every moving part, keyed: rows by id, section titles by name. */
  const parts = () => {
    const map = new Map<string, HTMLElement>();
    for (const el of root.querySelectorAll<HTMLElement>("[data-flip]")) map.set(el.dataset.flip!, el);
    return map;
  };

  const toggle = (id: string) => {
    const was = pinnedIds();
    const pinning = !was.includes(id);
    if (pinning && props.maxPinned !== undefined && was.length >= props.maxPinned) {
      setAnnouncement(`Can't pin ${labelOf(id)}: ${props.maxPinned} items are already pinned.`);
      return;
    }
    const next = pinning ? [...was, id] : was.filter((p) => p !== id);
    const hadFocus = root.querySelector(`[data-flip="${CSS.escape(id)}"]`)?.contains(document.activeElement) ?? false;

    // A glide cut short by a quick second toggle may have left a row raised.
    for (const el of parts().values()) el.style.zIndex = "";
    const before = new Map([...parts()].map(([k, el]) => [k, el.getBoundingClientRect()]));
    if (props.pinned === undefined) setOwn(next);
    props.onPinnedChange?.(next);
    // Apply the new order now, so everything can be measured in its new place.
    flush();
    setAnnouncement(pinning ? `Pinned ${labelOf(id)}` : `Unpinned ${labelOf(id)}`);

    const after = parts();
    if (hadFocus) after.get(id)?.querySelector<HTMLElement>("[data-pin-toggle]")?.focus({ preventScroll: true });
    if (reducedMotion()) return;
    for (const [key, el] of after) {
      const old = before.get(key);
      if (!old) {
        animate(el, { opacity: [0, 1] }, { duration: DURATION.standard, ease: EASE_OUT });
        continue;
      }
      const now = el.getBoundingClientRect();
      const dy = old.top - now.top;
      if (Math.abs(dy) < 0.5) continue;
      if (key === id) {
        // The moved item travels above the others.
        el.style.zIndex = "1";
        animate(el, { y: [dy, 0] }, { duration: DURATION.standard, ease: EASE_OUT }).then(() => {
          el.style.zIndex = "";
        });
      } else {
        animate(el, { y: [dy, 0] }, { duration: DURATION.standard, ease: EASE_OUT });
      }
    }
  };

  const row = (item: T) => (
    <li data-flip={item.id} class={cn("group/pin relative", props.itemClass)}>
      {props.children(item, {
        get pinned() {
          return pinnedIds().includes(item.id);
        },
        toggle: () => toggle(item.id),
      })}
    </li>
  );

  const title = (key: string, id: string, content: JSX.Element) => (
    <div
      data-flip={key}
      id={id}
      data-slot="pinned-list-title"
      class="relative flex h-7 items-center px-3 text-ui-xs font-medium text-muted-foreground"
    >
      {content}
    </div>
  );

  const showPinned = () => pinnedItems().length > 0 || props.pinnedEmpty !== undefined;

  return (
    <div ref={root} data-slot="pinned-list" role="group" aria-label={props.label} class={cn("flex flex-col", props.class)}>
      <Show when={showPinned()}>
        <section data-slot="pinned-list-pinned" aria-labelledby={props.pinnedTitle === null ? undefined : `${uid}-pinned`}>
          <Show when={props.pinnedTitle !== null}>{title("title:pinned", `${uid}-pinned`, props.pinnedTitle ?? labels().pinned)}</Show>
          <ul class="flex flex-col">
            <For each={pinnedItems()} keyed={(i) => i.id}>
              {(item) => <>{row(item())}</>}
            </For>
          </ul>
          <Show when={pinnedItems().length === 0}>
            <div data-flip="pinned:empty" class="relative px-3 py-2 text-ui-sm text-muted-foreground">
              {props.pinnedEmpty}
            </div>
          </Show>
        </section>
      </Show>
      <section data-slot="pinned-list-rest" aria-labelledby={props.restTitle === null ? undefined : `${uid}-rest`}>
        <Show when={props.restTitle !== null && (showPinned() || props.restTitle !== undefined)}>
          {title("title:rest", `${uid}-rest`, props.restTitle ?? labels().all)}
        </Show>
        <ul class="flex flex-col">
          <For each={restItems()} keyed={(i) => i.id}>
            {(item) => <>{row(item())}</>}
          </For>
        </ul>
      </section>
      <p aria-live="polite" aria-atomic="true" class="sr-only">
        {announcement()}
      </p>
    </div>
  );
}

export type PinToggleProps = Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  pinned: boolean;
  /** The item's name, for the button's accessible label. */
  label?: string;
  /**
   * When an unpinned toggle shows: `hover` (default) on row hover or focus with a mouse, always on
   * touch; `always` keeps a muted outline pin in place, which suits dense lists with a trailing column.
   */
  reveal?: "hover" | "always";
};

/** A small pin button: outline when unpinned, filled when pinned. */
export function PinToggle(props: PinToggleProps) {
  const labels = useLabels("pinnedList");
  const rest = omit(props, "pinned", "label", "reveal", "class");
  return (
    <WithTooltip
      type="button"
      tip={props.label ? (props.pinned ? labels().unpin : labels().pin) : labels().pin}
      data-pin-toggle=""
      data-pinned={props.pinned ? "" : undefined}
      aria-pressed={props.pinned ? "true" : "false"}
      aria-label={props.label ? labels().pinNamed(props.label) : labels().pin}
      {...rest}
      class={cn(
        "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none transition-[color,background-color,opacity] duration-quick ease-ash hover:bg-fill-hover hover:text-foreground focus-key:focus-border data-pinned:text-foreground",
        props.reveal === "always"
          ? "text-muted-foreground/60"
          : "pointer-fine:opacity-0 pointer-fine:group-hover/pin:opacity-100 focus-key:opacity-100 data-pinned:opacity-100",
        props.class,
      )}
    >
      <Show when={props.pinned} fallback={<PinIcon class="size-3.5" />}>
        <PinFilledIcon class="size-3.5" />
      </Show>
    </WithTooltip>
  );
}
