import { For, Show, createMemo, createSignal } from "solid-js";
import { CheckIcon, ChevronDownIcon, XIcon } from "../icons";
import { itemExitMotion } from "../lib/motion";
import { removeWithExit } from "../lib/presence";
import { cn } from "../lib/utils";
import { useLabels } from "./locale-provider";
import type { UiMessages } from "./locale-provider";

/*
 * FilterMenu: groups of options (stage, owner, region) that open and close, with the picked
 * filters shown as removable chips on top. One roving tab stop for the list: ↑ ↓ move through
 * headers and open options, → and ← open and close a group, Enter or Space toggles.
 *
 * shortcut: groups open without a height animation (a grid-rows animation would break the
 * no-layout-animation rule); add a motion height tween if it reads as abrupt.
 */

export type FilterOption = { id: string; label: string };
export type FilterGroup = {
  id: string;
  label: string;
  options: FilterOption[];
  /** Text before the option on its chip, e.g. "Deal: ". */
  chipPrefix?: string;
};
export type FilterValue = Record<string, string[]>;

export type FilterMenuProps = {
  groups: FilterGroup[];
  value?: FilterValue;
  defaultValue?: FilterValue;
  onChange?: (value: FilterValue) => void;
  /** Groups that start open. Default the first. */
  defaultOpen?: string[];
  /** Heading. Default "Filters". */
  title?: string;
  /** Show the keyboard hints under the list. Default true. */
  hints?: boolean;
  labels?: Partial<UiMessages["filterMenu"]>;
  class?: string;
};

type Row = { kind: "group"; group: FilterGroup } | { kind: "option"; group: FilterGroup; option: FilterOption };

export function FilterMenu(props: FilterMenuProps) {
  const labels = useLabels("filterMenu", () => props.labels);
  const [inner, setInner] = createSignal<FilterValue>(() => props.value ?? props.defaultValue ?? {});
  const value = () => props.value ?? inner();
  const [open, setOpen] = createSignal<string[]>(() => props.defaultOpen ?? (props.groups[0] ? [props.groups[0].id] : []));
  const [active, setActive] = createSignal(0);
  const [announce, setAnnounce] = createSignal("");
  let list!: HTMLDivElement;

  const commit = (next: FilterValue) => {
    setInner(next);
    props.onChange?.(next);
  };
  const isOn = (g: string, o: string) => value()[g]?.includes(o) ?? false;
  const toggle = (g: FilterGroup, o: FilterOption) => {
    const cur = value()[g.id] ?? [];
    const on = cur.includes(o.id);
    commit({ ...value(), [g.id]: on ? cur.filter((x) => x !== o.id) : [...cur, o.id] });
    setAnnounce((on ? labels().removed : labels().added)(`${g.chipPrefix ?? ""}${o.label}`));
  };
  const isOpen = (g: string) => open().includes(g);
  const setGroup = (g: string, v: boolean) => setOpen((o) => (v ? [...o.filter((x) => x !== g), g] : o.filter((x) => x !== g)));

  const rows = createMemo<Row[]>(() =>
    props.groups.flatMap((group) => [
      { kind: "group" as const, group },
      ...(isOpen(group.id) ? group.options.map((option) => ({ kind: "option" as const, group, option })) : []),
    ]),
  );
  const chips = createMemo(() =>
    props.groups.flatMap((g) => g.options.filter((o) => isOn(g.id, o.id)).map((o) => ({ g, o, text: `${g.chipPrefix ?? ""}${o.label}` }))),
  );
  const rowIndex = (r: Row) => rows().findIndex((x) => x.group.id === r.group.id && (r.kind === "group" ? x.kind === "group" : x.kind === "option" && x.option.id === r.option.id));
  const focusRow = (i: number) => {
    const n = Math.max(0, Math.min(rows().length - 1, i));
    setActive(n);
    queueMicrotask(() => list.querySelectorAll<HTMLElement>("[data-row]")[n]?.focus());
  };

  const onKeyDown = (e: KeyboardEvent, r: Row) => {
    const i = rowIndex(r);
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        return focusRow(i + 1);
      case "ArrowUp":
        e.preventDefault();
        return focusRow(i - 1);
      case "Home":
        e.preventDefault();
        return focusRow(0);
      case "End":
        e.preventDefault();
        return focusRow(rows().length - 1);
      case "ArrowRight":
        if (r.kind === "group" && !isOpen(r.group.id)) {
          e.preventDefault();
          setGroup(r.group.id, true);
        }
        return;
      case "ArrowLeft":
        e.preventDefault();
        if (r.kind === "group") setGroup(r.group.id, false);
        else focusRow(rows().findIndex((x) => x.kind === "group" && x.group.id === r.group.id));
        return;
      case " ":
      case "Enter":
        e.preventDefault();
        if (r.kind === "group") setGroup(r.group.id, !isOpen(r.group.id));
        else toggle(r.group, r.option);
    }
  };

  const rowClass =
    "flex w-full cursor-pointer items-center gap-2 rounded-inner px-2 text-start outline-none transition-colors duration-instant hover:bg-accent focus-key:bg-focus-highlight";

  return (
    <div data-slot="filter-menu" class={cn("flex w-72 flex-col gap-2 frame-lg frame-inset-1 border border-border bg-popover text-popover-foreground shadow-surface p-1 text-popover-foreground", props.class)}>
      <div class="flex items-center justify-between px-2 pt-1.5">
        <h3 class="text-ui font-semibold">{props.title ?? labels().title}</h3>
        <button
          type="button"
          disabled={!chips().length}
          onClick={() => {
            commit({});
            setAnnounce(labels().cleared);
          }}
          class="rounded-inner px-1.5 py-0.5 text-ui-sm text-muted-foreground outline-none transition-colors duration-instant hover:text-foreground focus-key:focus-border disabled:opacity-50"
        >
          {labels().clearAll}
        </button>
      </div>
      <div data-slot="filter-menu-chips" class="flex min-h-8 flex-wrap gap-1 rounded-lg bg-well p-1 shadow-well">
        <Show when={chips().length} fallback={<span class="px-1.5 py-1 text-ui-sm text-muted-foreground">{labels().empty}</span>}>
          <For each={chips()}>
            {(c) => (
              <span class={cn("flex h-6 max-w-full animate-pop items-center gap-1 frame-inner frame-inset-0.5 bg-card ps-2 pe-0.5 text-ui-sm font-medium shadow-raised", itemExitMotion)}>
                <span class="truncate">{c.text}</span>
                <button
                  type="button"
                  aria-label={labels().remove(c.text)}
                  onClick={(e) => void removeWithExit(e.currentTarget.parentElement, () => toggle(c.g, c.o))}
                  class="grid size-5 shrink-0 cursor-pointer place-items-center rounded-inner text-muted-foreground outline-none transition-colors duration-instant hover:bg-muted hover:text-foreground focus-key:focus-border"
                >
                  <XIcon size={12} />
                </button>
              </span>
            )}
          </For>
        </Show>
      </div>
      <div ref={list} role="group" aria-label={props.title ?? labels().title} class="flex flex-col">
        <For each={props.groups}>
          {(g) => {
            const count = () => value()[g.id]?.length ?? 0;
            const headerRow: Row = { kind: "group", group: g };
            return (
              <div class="flex flex-col">
                <button
                  data-row
                  type="button"
                  aria-expanded={isOpen(g.id) ? "true" : "false"}
                  aria-controls={`filter-${g.id}`}
                  tabindex={rows()[Math.min(active(), rows().length - 1)]?.kind === "group" && rows()[Math.min(active(), rows().length - 1)]?.group.id === g.id ? 0 : -1}
                  onFocus={() => setActive(rowIndex(headerRow))}
                  onClick={() => setGroup(g.id, !isOpen(g.id))}
                  onKeyDown={(e) => onKeyDown(e, headerRow)}
                  class={cn(rowClass, "h-8 text-ui font-medium")}
                >
                  <span class="flex-1">{g.label}</span>
                  <Show when={count()}>
                    <span class="rounded-full bg-secondary px-1.5 text-ui-xs tabular-nums">{count()}</span>
                  </Show>
                  <ChevronDownIcon class={cn("size-3.5 text-muted-foreground transition-transform duration-quick ease-ash motion-reduce:transition-none", isOpen(g.id) && "rotate-180")} />
                </button>
                <Show when={isOpen(g.id)}>
                  <div id={`filter-${g.id}`} class="flex animate-rise flex-col pb-1">
                    <For each={g.options}>
                      {(o) => {
                        const row: Row = { kind: "option", group: g, option: o };
                        const current = () => {
                          const a = rows()[Math.min(active(), rows().length - 1)];
                          return a?.kind === "option" && a.group.id === g.id && a.option.id === o.id;
                        };
                        return (
                          <div
                            data-row
                            role="checkbox"
                            aria-checked={isOn(g.id, o.id) ? "true" : "false"}
                            tabindex={current() ? 0 : -1}
                            onFocus={() => setActive(rowIndex(row))}
                            onClick={() => toggle(g, o)}
                            onKeyDown={(e) => onKeyDown(e, row)}
                            class={cn(rowClass, "h-7 ps-3 text-ui")}
                          >
                            <span
                              aria-hidden="true"
                              data-checked={isOn(g.id, o.id) ? "" : undefined}
                              class="grid size-4 shrink-0 place-items-center rounded-sm bg-background shadow-well transition-colors duration-instant data-checked:bg-primary data-checked:text-primary-foreground data-checked:shadow-none"
                            >
                              <Show when={isOn(g.id, o.id)}>
                                <CheckIcon size={12} weight="bold" class="animate-pop" />
                              </Show>
                            </span>
                            <span class="truncate">{o.label}</span>
                          </div>
                        );
                      }}
                    </For>
                  </div>
                </Show>
              </div>
            );
          }}
        </For>
      </div>
      <Show when={props.hints !== false}>
        <p class="border-t border-border px-2 pt-1.5 pb-1 text-ui-xs text-muted-foreground">↑↓ move · → open · ← close · Space toggles</p>
      </Show>
      <span aria-live="polite" class="sr-only">
        {announce()}
      </span>
    </div>
  );
}
