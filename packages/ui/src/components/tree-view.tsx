import type { JSX } from "@solidjs/web";
import { For, Show, createEffect, createMemo, createSignal, createUniqueId, omit, onCleanup, onSettled, untrack } from "solid-js";
import { cva } from "class-variance-authority";
import { animate } from "motion";
import { ChevronRightIcon } from "../icons";
import { createIndicatorMotion, DURATION, reducedMotion, SPRING_THUMB } from "../lib/motion";
import { cn } from "../lib/utils";
import { useLabels } from "./locale-provider";

/*
 * A nested hierarchy of branches and leaves. Each branch folds from a single physical height
 * clock (like SidebarIndex): distance-scaled duration, asymmetric easing, chevron scrubbed in
 * lockstep, child rows peeling in and out as the curtain passes, and mid-flight reversal without
 * resetting visible rows. A spring-driven hover pill and active selection pill glide across rows.
 *
 * Follows the WAI-ARIA tree pattern: one tab stop, ↑ ↓ move, → opens or goes to the first child,
 * ← closes or goes to the parent, Home / End, * opens every sibling, and typing a name jumps to it.
 *
 *   <TreeView aria-label="Workspace" items={items} defaultExpanded={["src"]} onSelect={(id) => open(id)} />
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
  /** Optional class applied to the icon container (e.g. file-type colour). */
  iconClass?: string;
  /** Quiet text at the end of the row, e.g. a count or a size. */
  meta?: JSX.Element;
  disabled?: boolean;
  class?: string;
  /** Optional node kind exposed as `data-type` on the item (e.g. `"file"` | `"folder"`). */
  dataType?: string;
  /** Any list (even an empty one) makes the node a branch that opens and closes. */
  children?: TreeNode[];
};

export type TreeViewVariant = "default" | "ghost" | "card";
export type TreeViewSize = "default" | "sm";

export const treeViewVariants = cva(
  "group/tree-view relative block min-w-0 text-foreground [&_ul[role=group]]:before:start-(--guide-x)",
  {
    variants: {
      variant: { default: "", ghost: "", card: "frame-2xl frame-p-2.5 border border-border bg-card shadow-raised" },
      size: { default: "text-ui", sm: "text-ui" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export type TreeViewProps = Omit<JSX.HTMLAttributes<HTMLUListElement>, "children" | "onSelect"> & {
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
  /** Shown inside an open branch without children. Default `"Empty"`. Pass `null` to omit. */
  emptyText?: string | null;
  /** Indent per level in px (default 18, or 14 at `size="sm"`). */
  indent?: number;
  variant?: TreeViewVariant;
  /** Row density: `default` 32px rows, `sm` 28px compact rows. */
  size?: TreeViewSize;
  /** Custom `data-slot` on the root (default `"tree-view"`). */
  "data-slot"?: string;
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

/** Smoothstep [0, 1] across a physical height window `[start, end]`. */
function phase(height: number, start: number, end: number) {
  if (end <= start) return height >= end ? 1 : 0;
  const t = Math.max(0, Math.min(1, (height - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function TreeView(props: TreeViewProps) {
  const labels = useLabels("treeView");
  const rest = omit(
    props,
    "items", "expanded", "defaultExpanded", "onExpandedChange", "selected", "defaultSelected",
    "onSelect", "guides", "emptyText", "indent", "variant", "size", "class", "data-slot",
  );
  const uid = createUniqueId();
  let root!: HTMLUListElement;
  let hoverEl!: HTMLSpanElement;
  let indicatorEl!: HTMLSpanElement;
  const els = new Map<string, HTMLLIElement>();
  const rows = new Map<string, HTMLDivElement>();
  const size = () => props.size ?? "default";
  const variant = () => props.variant ?? "default";
  const stepPx = () => props.indent ?? (size() === "sm" ? 14 : 18);
  const basePadPx = () => (size() === "sm" ? 6 : 8);
  const indentExpr = (depth: number) => `calc(${basePadPx()}px + min(${depth} * ${stepPx()}px, 45%))`;

  const tree = createMemo(() => normalize(props.items));
  const [innerOpen, setInnerOpen] = createSignal<string[]>(untrack(() => props.defaultExpanded ?? []));
  const openList = () => props.expanded ?? innerOpen();
  const open = createMemo(() => new Set(openList().map(String)));
  const [innerSel, setInnerSel] = createSignal<string | null>(untrack(() => props.defaultSelected ?? null));
  const selected = () => (props.selected !== undefined ? props.selected : innerSel());
  const [focused, setFocused] = createSignal<string | null>(null);
  const [ready, setReady] = createSignal(false, { ownedWrite: true });
  // Branches opened once keep their rows mounted, so closing can animate smoothly.
  const seen = new Set<string>();
  const folds = new Map<string, { stop: () => void }>();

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
  const visibleIds = createMemo(() => new Set(visible().map((e) => e.id)));
  const nav = createMemo(() => visible().filter((e) => !e.node.disabled));
  const stop = createMemo(() => (nav().find((e) => e.id === focused()) ?? nav().find((e) => e.id === selected()) ?? nav()[0])?.id);

  const moveHover = createIndicatorMotion(SPRING_THUMB);
  const moveSelected = createIndicatorMotion(SPRING_THUMB);

  const boxOf = (row: HTMLElement) => {
    const r = row.getBoundingClientRect();
    const p = root.getBoundingClientRect();
    return {
      x: r.left - p.left + root.scrollLeft,
      y: r.top - p.top + root.scrollTop,
      width: r.width,
      height: r.height,
    };
  };

  const syncRadius = (pill: HTMLElement, row: HTMLElement) => {
    const r = getComputedStyle(row).borderRadius;
    if (r) pill.style.borderRadius = r;
  };

  const placeSelected = (glide: boolean, id = untrack(selected)) => {
    if (!indicatorEl || !root) return;
    const isShown = id != null && untrack(visibleIds).has(id);
    const row = isShown ? rows.get(id) : undefined;
    if (!row || !row.offsetWidth || !row.offsetHeight) {
      moveSelected(indicatorEl, null, false);
      return;
    }
    syncRadius(indicatorEl, row);
    moveSelected(indicatorEl, boxOf(row), glide);
    setReady(true);
  };

  const onPointerOver = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !hoverEl || !root) return;
    const row = (e.target as HTMLElement).closest<HTMLElement>('[data-slot="tree-view-row"]');
    if (!row || !root.contains(row) || row.matches("[data-selected],[data-disabled]")) {
      hoverEl.style.opacity = "0";
      return;
    }
    if (e.relatedTarget instanceof Node && row.contains(e.relatedTarget)) return;
    syncRadius(hoverEl, row);
    moveHover(hoverEl, boxOf(row), true);
  };
  const onPointerLeave = () => {
    if (hoverEl) hoverEl.style.opacity = "0";
  };
  const onPointerDown = () => {
    if (hoverEl) hoverEl.style.opacity = "0";
  };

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

  onSettled(() => {
    placeSelected(false);
    const ro = new ResizeObserver(() => {
      if (folds.size === 0) placeSelected(false);
    });
    if (root) ro.observe(root);
    return () => {
      ro.disconnect();
      for (const fold of folds.values()) fold.stop();
      folds.clear();
    };
  });

  createEffect(
    () => [selected(), tree()] as const,
    ([id], prev) => {
      // Glide when selection changes; snap when the tree structure itself reloads asynchronously.
      placeSelected(prev !== undefined && prev[0] !== id, id);
    },
  );

  // When a branch closes over the focused row, move focus up to the nearest visible ancestor.
  createEffect(visible, (list) => {
    if (!root) return;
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

        let liEl: HTMLLIElement | undefined;
        let rowEl: HTMLDivElement | undefined;
        let groupEl: HTMLUListElement | undefined;
        let chevronEl: HTMLSpanElement | undefined;
        let initialized = false;

        // Drive branch height, chevron turn, child row cascade and selection pill from one physical clock.
        createEffect(
          () => (branch ? isOpen() : null),
          (opening) => {
            if (opening === null || typeof window === "undefined") return;
            const listEl = groupEl;
            if (!listEl) return;

            const settleBranch = (targetOpen: boolean) => {
              folds.get(e.id)?.stop();
              folds.delete(e.id);
              listEl.inert = !targetOpen;
              listEl.style.display = targetOpen ? "" : "none";
              listEl.style.height = "";
              listEl.style.opacity = "";
              listEl.style.overflow = "";
              if (chevronEl) chevronEl.style.rotate = "";
              placeSelected(false);
            };

            // Initial mount matches SSR state with zero animation.
            if (!initialized) {
              initialized = true;
              settleBranch(opening);
              return;
            }

            if (reducedMotion()) {
              settleBranch(opening);
              return;
            }

            // Capture current painted height so rapid mid-flight reversals retrace smoothly.
            const from = listEl.style.display === "none" ? 0 : listEl.offsetHeight;
            folds.get(e.id)?.stop();
            folds.delete(e.id);

            listEl.style.display = "";
            listEl.style.height = "";
            listEl.style.overflow = "hidden";
            listEl.inert = !opening;

            const limit = listEl.scrollHeight;
            const start = Math.min(limit, from);
            const end = opening ? limit : 0;
            const distance = Math.abs(end - start);
            if (!distance) {
              settleBranch(opening);
              return;
            }

            const duration =
              (opening ? DURATION.standard : DURATION.quick) +
              Math.min(DURATION.slow - DURATION.standard, Math.sqrt(distance) * 0.009);
            const rtl = root ? getComputedStyle(root).direction === "rtl" : false;
            const openAngle = rtl ? -90 : 90;
            const childRows = Array.from(
              listEl.querySelectorAll<HTMLElement>(':scope > li:nth-child(-n+12) > [data-slot="tree-view-row"]'),
            );
            const selId = untrack(selected);
            const selRow = selId != null ? rows.get(selId) : undefined;
            const selInside = Boolean(selRow && listEl.contains(selRow));
            const selBottom = selInside && selRow ? selRow.offsetTop + selRow.offsetHeight : 0;

            function draw(height: number) {
              if (chevronEl) chevronEl.style.rotate = `${openAngle * phase(height, 0, limit * 0.85)}deg`;
              listEl!.style.height = `${height}px`;
              listEl!.style.opacity = String(phase(height, 0, Math.min(48, limit)));
              childRows.forEach((rowEl, i) => {
                const onset = Math.min(i * 24, limit * 0.65);
                const progress = phase(height, onset, Math.min(limit, onset + 72 + limit * 0.18));
                rowEl.style.opacity = String(progress);
                rowEl.style.translate = `0 ${-5 * (1 - progress)}px`;
              });
              if (selInside && indicatorEl) {
                if (selRow && selRow.offsetWidth && selRow.offsetHeight) {
                  syncRadius(indicatorEl, selRow);
                  moveSelected(indicatorEl, boxOf(selRow), false);
                }
                indicatorEl.style.opacity = String(phase(height, Math.max(0, selBottom - 12), Math.min(limit, selBottom + 36)));
              } else {
                placeSelected(false);
              }
            }

            const clearChildren = () => {
              for (const rowEl of childRows) {
                rowEl.style.opacity = "";
                rowEl.style.translate = "";
              }
            };

            draw(start);
            const run = animate(start, end, {
              duration,
              ease: opening ? [0.2, 0.72, 0.22, 1] : [0.42, 0, 0.24, 1],
              onUpdate: draw,
              onComplete: () => {
                clearChildren();
                settleBranch(opening);
              },
            });
            folds.set(e.id, {
              stop() {
                run.stop();
                clearChildren();
                if (chevronEl) chevronEl.style.rotate = "";
              },
            });
          },
        );

        onCleanup(() => {
          folds.get(e.id)?.stop();
          folds.delete(e.id);
          if (els.get(e.id) === liEl) els.delete(e.id);
          if (rows.get(e.id) === rowEl) rows.delete(e.id);
        });

        return (
          <li
            ref={(el: HTMLLIElement) => {
              liEl = el;
              els.set(e.id, el);
            }}
            role="treeitem"
            data-id={e.id}
            data-type={e.node.dataType}
            aria-level={e.depth + 1}
            aria-posinset={e.pos}
            aria-setsize={e.size}
            aria-expanded={branch ? (String(isOpen()) as "true" | "false") : undefined}
            aria-selected={String(isSelected()) as "true" | "false"}
            aria-disabled={disabled ? "true" : undefined}
            aria-labelledby={labelId}
            aria-describedby={e.node.meta != null ? metaId : undefined}
            tabindex={e.id === stop() ? 0 : -1}
            onFocus={(ev) => {
              if (ev.target === ev.currentTarget) setFocused(e.id);
            }}
            class="group/item relative z-10 block outline-none"
          >
            <div
              ref={(el: HTMLDivElement) => {
                rowEl = el;
                rows.set(e.id, el);
              }}
              data-slot="tree-view-row"
              data-type={e.node.dataType}
              data-selected={isSelected() ? "" : undefined}
              data-disabled={disabled ? "" : undefined}
              class={cn(
                "flex cursor-pointer items-center gap-1.5 overflow-hidden rounded-lg pe-2 text-ui select-none transition-colors duration-instant ease-ash pointer-coarse:h-10",
                size() === "sm" ? "h-7" : "h-8",
                "group-data-[variant=card]/tree-view:rounded-inner",
                "group-[:focus-visible:not([data-pointer-focus])]/item:bg-focus-highlight",
                !ready() && isSelected() && "bg-fill-active",
                isSelected() ? "font-medium text-foreground" : !disabled && "pointer-coarse:hover:bg-secondary",
                disabled && "cursor-not-allowed opacity-45",
                e.node.class,
              )}
              style={{ "padding-inline-start": indentExpr(e.depth) }}
              onMouseDown={(ev) => disabled && ev.preventDefault()}
              onClick={() => {
                if (disabled) return;
                select(e);
                if (branch) setOpen(e.id, !isOpen());
              }}
            >
              <span
                ref={(el: HTMLSpanElement) => (chevronEl = el)}
                aria-hidden="true"
                class={cn(
                  "grid size-4 flex-none place-items-center text-muted-foreground/75",
                  branch && isOpen() && "rotate-90 rtl:-rotate-90",
                )}
              >
                <Show when={branch}>
                  <ChevronRightIcon class="size-3.5 rtl:-scale-x-100" />
                </Show>
              </span>
              <Show when={(isOpen() && e.node.openIcon) || e.node.icon}>
                {(icon) => (
                  <span
                    aria-hidden="true"
                    class={cn(
                      "me-0.5 grid size-4 flex-none place-items-center overflow-hidden [&_svg]:size-full",
                      e.node.iconClass ?? (isSelected() ? "text-foreground" : "text-muted-foreground"),
                    )}
                  >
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
              <ul
                ref={(el: HTMLUListElement) => (groupEl = el)}
                role="group"
                style={{
                  display: untrack(isOpen) ? undefined : "none",
                  "--guide-x": `calc(${indentExpr(e.depth)} + 0.5rem - 0.5px)`,
                }}
                class={cn(
                  "relative min-h-0",
                  props.guides !== false &&
                    "before:pointer-events-none before:absolute before:inset-y-1 before:w-px before:bg-border before:transition-colors has-[>[aria-selected=true]]:before:bg-foreground/25",
                )}
              >
                <Show when={mountKids()}>
                  <Show
                    when={e.kids!.length}
                    fallback={
                      <Show when={props.emptyText !== null}>
                        <li
                          role="none"
                          class="flex h-7 items-center text-ui-sm whitespace-nowrap text-muted-foreground/70"
                          style={{ "padding-inline-start": `calc(${indentExpr(e.depth + 1)} + 1.375rem)` }}
                        >
                          {props.emptyText ?? labels().empty}
                        </li>
                      </Show>
                    }
                  >
                    <Level list={e.kids!} />
                  </Show>
                </Show>
              </ul>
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
      data-slot={props["data-slot"] ?? "tree-view"}
      data-variant={variant()}
      data-size={size()}
      onKeyDown={onKeyDown}
      onPointerOver={onPointerOver}
      onPointerLeave={onPointerLeave}
      onPointerDown={onPointerDown}
      class={cn(treeViewVariants({ variant: variant(), size: size() }), props.class)}
      {...rest}
    >
      <li role="none" aria-hidden="true" class="pointer-events-none">
        <span
          ref={hoverEl}
          data-slot="tree-view-hover"
          class={cn(
            "pointer-events-none absolute top-0 left-0 z-0 rounded-lg bg-secondary opacity-0 transition-opacity duration-instant",
            "group-data-[variant=card]/tree-view:rounded-inner",
          )}
        />
        <span
          ref={indicatorEl}
          data-slot="tree-view-indicator"
          class={cn(
            "pointer-events-none absolute top-0 left-0 z-0 rounded-lg bg-fill-active opacity-0",
            "group-data-[variant=card]/tree-view:rounded-inner",
          )}
        />
      </li>
      <Level list={tree().roots} />
    </ul>
  );
}
