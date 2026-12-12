import type { JSX } from "@solidjs/web";
import { For, Show, createEffect, createMemo, createSignal, createUniqueId, untrack } from "solid-js";
import { ChevronRightIcon } from "../icons";
import { cn } from "../lib/utils";

/*
 * A nested list of folders and files, or any hierarchy. A chevron opens and closes a branch, which
 * grows and shrinks in height; thin guides show which level a row is on. One row can be selected.
 *
 * Follows the WAI-ARIA tree pattern: one tab stop, ↑ ↓ move, → opens or goes to the first child,
 * ← closes or goes to the parent, Home / End, * opens every sibling, and typing a name jumps to it.
 *
 *   <TreeView aria-label="Files" items={files} defaultExpanded={["src"]} onSelect={(id) => open(id)} />
 */

export type TreeNode = {
  /** Unique in the whole tree. */
  id: string;
  /** One line; long names end in … with the full name on hover. Also what typing jumps to. */
  label: string;
  /** A glyph before the name, e.g. a folder or file icon (16px). */
  icon?: JSX.Element;
  /** A glyph for while the branch is open, e.g. an open folder. Falls back to `icon`. */
  openIcon?: JSX.Element;
  /** Quiet text at the end of the row, e.g. a count or a size. */
  meta?: JSX.Element;
  disabled?: boolean;
  /** Any list (even an empty one) makes the node a branch that opens and closes. */
  children?: TreeNode[];
};

export type TreeViewProps = {
  items: TreeNode[];
  /** Controlled: the ids of the open branches. */
  expanded?: string[];
  /** Uncontrolled: the branches open at the start. */
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
  /** Controlled: the id of the selected row, or null for none. */
  selected?: string | null;
  /** Uncontrolled: the row selected at the start. */
  defaultSelected?: string | null;
  /** A row was picked, by a click, Enter or Space. */
  onSelect?: (id: string, node: TreeNode) => void;
  /** Thin vertical lines that show each level. Default true. */
  guides?: boolean;
  /** Shown inside an open branch without children. Default "Empty". */
  emptyText?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  class?: string;
};

/** A node with what the tree works out about it: its level, parent and place among its siblings. */
type Entry = { node: TreeNode; id: string; depth: number; parent: string | null; pos: number; size: number; kids: Entry[] | null };

function normalize(items: TreeNode[]) {
  const byId = new Map<string, Entry>();
  const walk = (list: TreeNode[], depth: number, parent: string | null): Entry[] => {
    const out: Entry[] = [];
    for (const node of list) {
      if (!node || node.id == null || byId.has(String(node.id))) continue;
      const e: Entry = { node, id: String(node.id), depth, parent, pos: 0, size: 0, kids: null };
      byId.set(e.id, e);
      out.push(e);
    }
    out.forEach((e, i) => {
      e.pos = i + 1;
      e.size = out.length;
      e.kids = Array.isArray(e.node.children) ? walk(e.node.children, depth + 1, e.id) : null;
    });
    return out;
  };
  return { roots: walk(items, 0, null), byId };
}

/** Indent per level, capped so deep trees keep room for names. */
const indent = (depth: number) => `calc(0.5rem + min(${depth} * 1.125rem, 45%))`;

export function TreeView(props: TreeViewProps) {
  const uid = createUniqueId();
  let root!: HTMLUListElement;
  const els = new Map<string, HTMLLIElement>();
  const tree = createMemo(() => normalize(props.items));
  const [innerOpen, setInnerOpen] = createSignal<string[]>(untrack(() => props.defaultExpanded ?? []));
  const openList = () => props.expanded ?? innerOpen();
  const open = createMemo(() => new Set(openList().map(String)));
  const [innerSel, setInnerSel] = createSignal<string | null>(untrack(() => props.defaultSelected ?? null));
  const selected = () => (props.selected !== undefined ? props.selected : innerSel());
  const [focused, setFocused] = createSignal<string | null>(null);
  // Branches opened once keep their rows mounted, so closing can animate.
  const seen = new Set<string>();

  const visible = createMemo(() => {
    const out: Entry[] = [];
    const walk = (list: Entry[]) => {
      for (const e of list) {
        out.push(e);
        if (e.kids && open().has(e.id)) walk(e.kids);
      }
    };
    walk(tree().roots);
    return out;
  });
  const nav = createMemo(() => visible().filter((e) => !e.node.disabled));
  const stop = createMemo(() => (nav().find((e) => e.id === focused()) ?? nav().find((e) => e.id === selected()) ?? nav()[0])?.id);

  const commitOpen = (next: string[]) => {
    if (props.expanded === undefined) setInnerOpen(next);
    props.onExpandedChange?.(next);
  };
  const setOpen = (id: string, to: boolean) => {
    if (open().has(id) === to) return;
    commitOpen(to ? [...openList(), id] : openList().filter((x) => String(x) !== id));
  };
  const select = (e: Entry) => {
    if (e.node.disabled) return;
    if (props.selected === undefined) setInnerSel(e.id);
    props.onSelect?.(e.id, e.node);
  };
  const focusId = (id: string | null | undefined) => id && els.get(id)?.focus();

  // When a branch closes over the focused row, move focus up to the nearest visible ancestor.
  createEffect(visible, (list) => {
    const active = document.activeElement as HTMLElement | null;
    if (!active || !root.contains(active) || active.getAttribute("role") !== "treeitem") return;
    const shown = new Set(list.map((e) => e.id));
    let id: string | null | undefined = active.dataset.id;
    if (id && shown.has(id)) return;
    while (id && !shown.has(id)) id = tree().byId.get(id)?.parent;
    focusId(id);
  });

  const typed = { text: "", at: 0 };
  const typeAhead = (key: string, from: number) => {
    const now = Date.now();
    typed.text = now - typed.at > 700 ? key : typed.text + key;
    typed.at = now;
    const q = typed.text.toLocaleLowerCase();
    // Repeating one letter cycles through the names that start with it.
    const same = [...q].every((c) => c === q[0]);
    const needle = same ? q[0]! : q;
    const list = nav();
    for (let k = 0; k < list.length; k++) {
      const e = list[((same ? from + 1 : from) + k + list.length) % list.length]!;
      if (e.node.label.trimStart().toLocaleLowerCase().startsWith(needle)) return focusId(e.id);
    }
  };

  const onKeyDown = (ev: KeyboardEvent) => {
    const el = ev.target as HTMLElement;
    if (el.getAttribute("role") !== "treeitem" || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const e = tree().byId.get(el.dataset.id ?? "");
    if (!e) return;
    const list = nav();
    const at = list.indexOf(e);
    const rtl = getComputedStyle(root).direction === "rtl";
    const isOpen = e.kids !== null && open().has(e.id);
    let done = true;
    switch (ev.key) {
      case "ArrowDown":
        focusId(list[at + 1]?.id);
        break;
      case "ArrowUp":
        focusId(list[at - 1]?.id);
        break;
      case "Home":
        focusId(list[0]?.id);
        break;
      case "End":
        focusId(list[list.length - 1]?.id);
        break;
      case rtl ? "ArrowLeft" : "ArrowRight":
        if (e.kids && !e.node.disabled) {
          if (!isOpen) setOpen(e.id, true);
          else focusId(e.kids.find((k) => !k.node.disabled)?.id);
        }
        break;
      case rtl ? "ArrowRight" : "ArrowLeft":
        if (isOpen) setOpen(e.id, false);
        else focusId(e.parent);
        break;
      case "Enter":
        select(e);
        if (e.kids && !e.node.disabled) setOpen(e.id, !isOpen);
        break;
      case " ":
        select(e);
        break;
      case "*": {
        const siblings = e.parent ? (tree().byId.get(e.parent)?.kids ?? []) : tree().roots;
        const add = siblings.filter((s) => s.kids && !s.node.disabled && !open().has(s.id)).map((s) => s.id);
        if (add.length) commitOpen([...openList(), ...add]);
        break;
      }
      default:
        if (ev.key.length === 1 && /\S/.test(ev.key)) typeAhead(ev.key, at);
        else done = false;
    }
    if (done) ev.preventDefault();
  };

  const Level = (p: { list: Entry[] }) => (
    <For each={p.list}>
      {(e) => {
        const branch = e.kids !== null;
        const isOpen = () => branch && open().has(e.id);
        const isSelected = () => e.id === selected();
        const disabled = !!e.node.disabled;
        const labelId = `${uid}-l-${e.id}`;
        const metaId = `${uid}-m-${e.id}`;
        const mountKids = () => {
          if (isOpen()) seen.add(e.id);
          return isOpen() || seen.has(e.id);
        };
        return (
          <li
            ref={(el: HTMLLIElement) => {
              els.set(e.id, el);
            }}
            role="treeitem"
            data-id={e.id}
            aria-level={e.depth + 1}
            aria-posinset={e.pos}
            aria-setsize={e.size}
            aria-expanded={branch ? String(isOpen()) as "true" | "false" : undefined}
            aria-selected={String(isSelected()) as "true" | "false"}
            aria-disabled={disabled ? "true" : undefined}
            aria-labelledby={labelId}
            aria-describedby={e.node.meta != null ? metaId : undefined}
            tabindex={e.id === stop() ? 0 : -1}
            onFocus={(ev) => {
              if (ev.target === ev.currentTarget) setFocused(e.id);
            }}
            class="group/item block outline-none"
          >
            <div
              data-slot="tree-view-row"
              class={cn(
                "flex h-8 cursor-pointer items-center gap-1.5 overflow-hidden rounded-lg pe-2 text-ui select-none transition-colors duration-instant ease-ash pointer-coarse:h-10",
                "group-focus-visible/item:ring-2 group-focus-visible/item:ring-ring group-focus-visible/item:ring-inset",
                isSelected() ? "bg-accent font-medium text-foreground" : !disabled && "hover:bg-accent/60",
                disabled && "cursor-not-allowed opacity-40",
              )}
              style={{ "padding-inline-start": indent(e.depth) }}
              onMouseDown={(ev) => disabled && ev.preventDefault()}
              onClick={() => {
                if (disabled) return;
                select(e);
                if (branch) setOpen(e.id, !isOpen());
              }}
            >
              <span aria-hidden="true" class="grid size-4 flex-none place-items-center text-muted-foreground/70">
                <Show when={branch}>
                  <ChevronRightIcon
                    class={cn("size-3.5 transition-transform duration-standard ease-ash motion-reduce:transition-none rtl:-scale-x-100", isOpen() && "rotate-90 rtl:-rotate-90")}
                  />
                </Show>
              </span>
              <Show when={(isOpen() && e.node.openIcon) || e.node.icon}>
                {(icon) => (
                  <span aria-hidden="true" class={cn("me-1 grid size-4 flex-none place-items-center overflow-hidden [&_svg]:size-full", isSelected() ? "text-foreground" : "text-muted-foreground")}>
                    {icon()}
                  </span>
                )}
              </Show>
              <span id={labelId} dir="auto" title={e.node.label} class="min-w-0 flex-1 truncate">
                {e.node.label}
              </span>
              <Show when={e.node.meta != null}>
                <span id={metaId} dir="auto" class="ms-2 max-w-[45%] flex-none truncate text-ui-sm font-normal text-muted-foreground tabular-nums">
                  {e.node.meta}
                </span>
              </Show>
            </div>
            <Show when={branch}>
              {/* The branch grows and shrinks in height; closed, its rows are hidden from keyboards and screen readers. */}
              <div
                class={cn(
                  "grid transition-[grid-template-rows,visibility] duration-standard ease-ash motion-reduce:transition-none",
                  isOpen() ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]",
                )}
              >
                <ul
                  role="group"
                  class={cn(
                    "relative min-h-0 overflow-hidden",
                    props.guides !== false &&
                      "before:pointer-events-none before:absolute before:inset-y-0.5 before:w-px before:bg-border before:transition-colors has-[>[aria-selected=true]]:before:bg-foreground/25",
                  )}
                  style={{ "--guide-x": `calc(${indent(e.depth)} + 0.5rem - 0.5px)` }}
                >
                  <Show when={mountKids()}>
                    <Show
                      when={e.kids!.length}
                      fallback={
                        <li role="none" class="flex h-8 items-center text-ui-sm whitespace-nowrap text-muted-foreground/70" style={{ "padding-inline-start": `calc(${indent(e.depth + 1)} + 1.375rem)` }}>
                          {props.emptyText ?? "Empty"}
                        </li>
                      }
                    >
                      <Level list={e.kids!} />
                    </Show>
                  </Show>
                </ul>
              </div>
            </Show>
          </li>
        );
      }}
    </For>
  );

  return (
    <ul
      ref={root}
      role="tree"
      data-slot="tree-view"
      aria-label={props["aria-label"]}
      aria-labelledby={props["aria-labelledby"]}
      class={cn("block min-w-0 text-foreground [&_ul[role=group]]:before:start-(--guide-x)", props.class)}
      onKeyDown={onKeyDown}
    >
      <Level list={tree().roots} />
    </ul>
  );
}
