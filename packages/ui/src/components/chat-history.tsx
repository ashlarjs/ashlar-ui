import type { JSX } from "@solidjs/web";
import { For, Show, createSignal, omit, onSettled } from "solid-js";
import { CircleDotIcon, EditIcon, MoreHorizontalIcon, PlusIcon, TrashIcon } from "../icons";
import { cn, composing } from "../lib/utils";
import { VirtualItems } from "../lib/virtual-items";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "./menu";
import { WithTooltip } from "./tooltip";

/*
 * ChatHistory: the rail of past chats beside a conversation. A new-chat action, a "Recent" list with
 * an unread dot and a short age per thread, and a menu per row (rename in place, mark unread,
 * delete). The age gives way to the menu button on hover or keyboard focus, in the same spot, so the
 * title never shifts.
 *
 *   <ChatHistory threads={threads()} activeId={id()} onSelect={open} onNewChat={start}
 *     onRename={rename} onToggleUnread={toggle} onDelete={remove} />
 *
 * Leave out a handler and its menu entry goes with it; with none, rows have no menu.
 *
 * Past 100 threads only the rows in view render (`virtualized` to choose).
 */

const VIRTUAL_THRESHOLD = 100;

export type ChatThread = {
  id: string;
  title: string;
  /** Last activity, for the age. */
  updatedAt: Date | number;
  unread?: boolean;
};

export type ChatHistoryLabels = {
  history?: string;
  newChat?: string;
  recent?: string;
  empty?: string;
  rename?: string;
  markUnread?: string;
  markRead?: string;
  delete?: string;
  unread?: string;
  /** Tooltip on a thread's actions button. Default "More actions". */
  actions?: string;
  actionsFor?: (title: string) => string;
};

export type ChatHistoryProps = Omit<JSX.HTMLAttributes<HTMLElement>, "onSelect" | "children"> & {
  threads: readonly ChatThread[];
  activeId?: string;
  onSelect: (id: string) => void;
  onNewChat?: () => void;
  onRename?: (id: string, title: string) => void;
  onToggleUnread?: (id: string) => void;
  onDelete?: (id: string) => void;
  /** Block switching, e.g. while a reply streams. */
  disabled?: boolean;
  /** Pinned under the list: an account strip, an export button. */
  footer?: JSX.Element;
  labels?: ChatHistoryLabels;
  /** Render only the rows in view. Default: on past 100 threads. */
  virtualized?: boolean;
};

export function ChatHistory(props: ChatHistoryProps) {
  const rest = omit(
    props,
    "threads", "activeId", "onSelect", "onNewChat", "onRename", "onToggleUnread", "onDelete", "disabled", "footer", "labels", "virtualized", "class",
  );
  // Ages render after hydration, from one clock for the whole list.
  const [now, setNow] = createSignal<number | undefined>();
  onSettled(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(id);
  });
  return (
    <nav
      data-slot="chat-history"
      aria-label={props.labels?.history ?? "Chat history"}
      class={cn("flex h-full min-h-0 flex-col gap-4 overflow-hidden", props.class)}
      {...rest}
    >
      <Show when={props.onNewChat}>
        <button
          type="button"
          onClick={() => props.onNewChat?.()}
          disabled={props.disabled}
          class="flex w-full items-center gap-2 rounded-control-md px-2 py-1.5 text-ui text-foreground transition-colors duration-instant outline-none hover:bg-foreground/6 focus-key:bg-focus-highlight disabled:pointer-events-none disabled:opacity-64 [&_svg]:size-4 [&_svg]:text-muted-foreground"
        >
          <PlusIcon />
          {props.labels?.newChat ?? "New chat"}
        </button>
      </Show>
      <div class="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto overscroll-contain scrollbar-thin">
        <p class="px-2 pb-1 text-ui-sm text-muted-foreground">{props.labels?.recent ?? "Recent"}</p>
        <Show
          when={props.threads.length}
          fallback={<p class="px-2 text-ui-sm text-muted-foreground">{props.labels?.empty ?? "Chats you start show up here."}</p>}
        >
          <Show
            when={props.virtualized ?? props.threads.length > VIRTUAL_THRESHOLD}
            fallback={
              <ul class="flex flex-col gap-0.5">
                <For each={props.threads}>{(thread) => <ThreadRow thread={thread} parent={props} now={now()} />}</For>
              </ul>
            }
          >
            {/* Padding, not a gap, between rows: the virtualizer measures each row's own box. */}
            <VirtualItems
              list
              items={props.threads}
              value={(thread) => thread.id}
              estimateSize={30}
              rowSelector={(id) => `[data-thread-id="${id}"]`}
              class="flex flex-col [&>[data-slot=chat-history-thread]]:pb-0.5"
            >
              {(thread) => <ThreadRow thread={thread} parent={props} now={now()} />}
            </VirtualItems>
          </Show>
        </Show>
      </div>
      <Show when={props.footer}>
        <div data-slot="chat-history-footer">{props.footer}</div>
      </Show>
    </nav>
  );
}

function ThreadRow(props: { thread: ChatThread; parent: ChatHistoryProps; now: number | undefined }) {
  const [menuOpen, setMenuOpen] = createSignal(false);
  const [renaming, setRenaming] = createSignal(false);
  const l = () => props.parent.labels ?? {};
  const active = () => props.thread.id === props.parent.activeId;
  const hasMenu = () => !!(props.parent.onRename || props.parent.onToggleUnread || props.parent.onDelete);
  const ms = () => (typeof props.thread.updatedAt === "number" ? props.thread.updatedAt : props.thread.updatedAt.getTime());

  let row!: HTMLLIElement;
  /** Leave rename; from the keyboard, focus goes back to the row rather than the page. */
  const finish = (refocus: boolean) => {
    // Found by id afterwards: a rename usually replaces the thread object, which remounts the row.
    const nav = row.closest("nav");
    const id = props.thread.id;
    setRenaming(false);
    if (refocus)
      requestAnimationFrame(() => nav?.querySelector<HTMLButtonElement>(`[data-thread-id="${CSS.escape(id)}"] button`)?.focus());
  };
  const commit = (input: HTMLInputElement, refocus: boolean) => {
    const next = input.value.trim();
    finish(refocus);
    if (next && next !== props.thread.title) props.parent.onRename?.(props.thread.id, next);
  };

  return (
    <li ref={row} data-slot="chat-history-thread" data-thread-id={props.thread.id} data-active={active() ? "" : undefined}>
      <Show
        when={!renaming()}
        fallback={
          <input
            ref={(el) =>
              requestAnimationFrame(() => {
                el.focus();
                el.select();
              })
            }
            aria-label={l().rename ?? "Rename chat"}
            value={props.thread.title}
            onKeyDown={(e) => {
              if (composing(e)) return;
              if (e.key === "Enter") {
                e.preventDefault();
                commit(e.currentTarget, true);
              } else if (e.key === "Escape") {
                e.preventDefault();
                finish(true);
              }
            }}
            onBlur={(e) => renaming() && commit(e.currentTarget, false)}
            class="w-full rounded-control-md bg-foreground/6 px-2 py-1.5 text-ui text-foreground outline-none focus-key:focus-border"
          />
        }
      >
        <div
          class={cn(
            "group/row relative flex items-center rounded-control-md transition-colors duration-instant",
            active() || menuOpen() ? "bg-foreground/6" : "hover:bg-foreground/6",
          )}
        >
          <button
            type="button"
            onClick={() => props.parent.onSelect(props.thread.id)}
            disabled={props.parent.disabled}
            aria-current={active() ? "page" : undefined}
            class="flex min-w-0 flex-1 items-center gap-1.5 rounded-control-md py-1.5 ps-2 text-start outline-none focus-key:bg-focus-highlight disabled:pointer-events-none disabled:opacity-64"
          >
            <Show when={props.thread.unread}>
              <span class="size-1.5 shrink-0 rounded-full bg-foreground">
                <span class="sr-only">{l().unread ?? "Unread"}</span>
              </span>
            </Show>
            <span class={cn("min-w-0 flex-1 truncate text-ui", props.thread.unread || active() ? "text-foreground" : "text-muted-foreground")}>
              {props.thread.title}
            </span>
          </button>
          {/* The age and the menu share one slot and are never both visible. */}
          <span class="group/slot relative flex h-7 min-w-7 shrink-0 items-center justify-center pe-1">
            <span
              aria-hidden="true"
              class={cn(
                "text-ui-xs text-muted-foreground tabular-nums transition-opacity duration-instant",
                hasMenu() && (menuOpen() ? "opacity-0" : "group-hover/row:opacity-0 group-has-[:focus-visible:not([data-pointer-focus])]/slot:opacity-0"),
              )}
            >
              {props.now !== undefined ? age(ms(), props.now) : ""}
            </span>
            <Show when={hasMenu()}>
              <span
                class={cn(
                  "absolute inset-0 flex items-center justify-center transition-opacity duration-instant",
                  menuOpen() ? "opacity-100" : "opacity-0 group-hover/row:opacity-100 group-has-[:focus-visible:not([data-pointer-focus])]/slot:opacity-100",
                )}
              >
                <Menu open={menuOpen()} onOpenChange={setMenuOpen} align="end">
                  <MenuTrigger
                    as={WithTooltip}
                    tip={l().actions ?? "More actions"}
                    aria-label={(l().actionsFor ?? ((t: string) => `More actions for ${t}`))(props.thread.title)}
                    class="inline-flex size-6 items-center justify-center rounded-control-sm text-muted-foreground outline-none hover:bg-foreground/6 hover:text-foreground focus-key:focus-border aria-expanded:text-foreground [&_svg]:size-3.5"
                  >
                    <MoreHorizontalIcon />
                  </MenuTrigger>
                  <MenuContent class="w-44">
                    <Show when={props.parent.onRename}>
                      <MenuItem onSelect={() => setRenaming(true)}>
                        <EditIcon />
                        {l().rename ?? "Rename"}
                      </MenuItem>
                    </Show>
                    <Show when={props.parent.onToggleUnread}>
                      <MenuItem onSelect={() => props.parent.onToggleUnread?.(props.thread.id)}>
                        <CircleDotIcon />
                        {props.thread.unread ? (l().markRead ?? "Mark as read") : (l().markUnread ?? "Mark as unread")}
                      </MenuItem>
                    </Show>
                    <Show when={props.parent.onDelete}>
                      <Show when={props.parent.onRename || props.parent.onToggleUnread}>
                        <MenuSeparator />
                      </Show>
                      <MenuItem variant="destructive" onSelect={() => props.parent.onDelete?.(props.thread.id)}>
                        <TrashIcon />
                        {l().delete ?? "Delete"}
                      </MenuItem>
                    </Show>
                  </MenuContent>
                </Menu>
              </span>
            </Show>
          </span>
        </div>
      </Show>
    </li>
  );
}

/** Compact ages for a narrow slot: now, 34m, 5h, 3d, 2w. */
function age(at: number, now: number) {
  const m = Math.round(Math.max(0, now - at) / 60_000);
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.round(h / 24);
  return d < 14 ? `${d}d` : `${Math.round(d / 7)}w`;
}
