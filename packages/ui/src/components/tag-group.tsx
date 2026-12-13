import type { JSX } from "@solidjs/web";
import { For, Show, createSignal, omit } from "solid-js";
import { cva } from "class-variance-authority";
import { XIcon } from "../icons";
import { itemExitMotion } from "../lib/motion";
import { removeWithExit } from "../lib/presence";
import { cn } from "../lib/utils";

/*
 * A row of tags you can pick from, remove, or both: filters above a list, labels on a record.
 * One tab stop for the whole group; arrow keys move between tags, Home and End jump to the ends.
 * With `selectionMode`, Space or Enter toggles a tag. With `onRemove`, Backspace or Delete removes
 * the focused tag and each tag gets its own × button.
 */
export type TagColor = "default" | "blue" | "green" | "orange" | "red" | "purple" | "pink" | "yellow" | "brown";

export type TagItem = { id: string; label: JSX.Element; color?: TagColor; disabled?: boolean; textValue?: string };

const tagVariants = cva(
  "group/tag inline-flex max-w-56 items-center gap-1 font-medium outline-none transition-[box-shadow,background-color,color] duration-instant select-none focus-key:focus-border data-disabled:pointer-events-none data-disabled:opacity-64",
  {
    variants: {
      size: {
        sm: "h-5 rounded-sm px-1.5 text-ui-xs [&_svg]:size-3",
        default: "h-6 rounded-md px-2 text-ui-sm [&_svg]:size-3",
        lg: "h-7 rounded-md px-2.5 text-ui [&_svg]:size-3.5",
      },
      color: {
        default: "bg-secondary text-secondary-foreground",
        blue: "bg-tag-blue-bg text-tag-blue-text",
        green: "bg-tag-green-bg text-tag-green-text",
        orange: "bg-tag-orange-bg text-tag-orange-text",
        red: "bg-tag-red-bg text-tag-red-text",
        purple: "bg-tag-purple-bg text-tag-purple-text",
        pink: "bg-tag-pink-bg text-tag-pink-text",
        yellow: "bg-tag-yellow-bg text-tag-yellow-text",
        brown: "bg-tag-brown-bg text-tag-brown-text",
      },
      selectable: { true: "cursor-pointer hover:brightness-[0.97] dark:hover:brightness-110", false: "" },
    },
    defaultVariants: { size: "default", color: "default", selectable: false },
  },
);

export type TagGroupProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange" | "children"> & {
  items: TagItem[];
  /** Picking: none (display only), one at a time, or several. Default "none". */
  selectionMode?: "none" | "single" | "multiple";
  /** Controlled: the selected ids. */
  selected?: string[];
  /** Uncontrolled: the ids selected at the start. */
  defaultSelected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  /** Makes tags removable: an × on each, and Backspace or Delete on the focused one. */
  onRemove?: (id: string) => void;
  size?: "sm" | "default" | "lg";
  /** Shown when there are no tags. */
  emptyText?: JSX.Element;
  /** Accessible name for each remove button. Default `Remove <text>`. */
  removeLabel?: (text: string) => string;
};

export function TagGroup(props: TagGroupProps) {
  const [own, setOwn] = createSignal<string[]>(props.defaultSelected ?? []);
  const [focusId, setFocusId] = createSignal<string | null>(null);
  const selected = () => props.selected ?? own();
  const mode = () => props.selectionMode ?? "none";
  const rest = omit(props, "class", "items", "selectionMode", "selected", "defaultSelected", "onSelectedChange", "onRemove", "size", "emptyText", "removeLabel");
  const refs = new Map<string, HTMLElement>();
  const enabled = () => props.items.filter((i) => !i.disabled);
  const tabStop = () => {
    const f = focusId();
    if (f && enabled().some((i) => i.id === f)) return f;
    return enabled().find((i) => selected().includes(i.id))?.id ?? enabled()[0]?.id;
  };
  const textOf = (i: TagItem) => i.textValue ?? (typeof i.label === "string" ? i.label : i.id);

  const toggle = (id: string) => {
    if (mode() === "none") return;
    const cur = selected();
    const next = mode() === "single" ? (cur.includes(id) ? [] : [id]) : cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    setOwn(next);
    props.onSelectedChange?.(next);
  };
  const focusTag = (id: string | undefined) => {
    if (!id) return;
    setFocusId(id);
    refs.get(id)?.focus();
  };
  const remove = (id: string) => {
    const list = enabled();
    const at = list.findIndex((i) => i.id === id);
    const next = list[at + 1] ?? list[at - 1];
    // Focus moves on at once; the tag shrinks out, then the owner drops it and the rest close up.
    if (next) focusTag(next.id);
    void removeWithExit(refs.get(id), () => props.onRemove?.(id));
  };
  const onKey = (e: KeyboardEvent, id: string) => {
    const list = enabled();
    const at = list.findIndex((i) => i.id === id);
    const rtl = (e.currentTarget as HTMLElement).closest("[dir]")?.getAttribute("dir") === "rtl";
    const fwd = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    if (e.key === fwd || e.key === "ArrowDown") focusTag(list[(at + 1) % list.length]?.id);
    else if (e.key === back || e.key === "ArrowUp") focusTag(list[(at - 1 + list.length) % list.length]?.id);
    else if (e.key === "Home") focusTag(list[0]?.id);
    else if (e.key === "End") focusTag(list[list.length - 1]?.id);
    else if ((e.key === " " || e.key === "Enter") && mode() !== "none") toggle(id);
    else if ((e.key === "Backspace" || e.key === "Delete") && props.onRemove) remove(id);
    else return;
    e.preventDefault();
  };

  return (
    <div
      role={mode() === "none" ? "list" : "listbox"}
      aria-multiselectable={mode() === "multiple" ? "true" : undefined}
      aria-orientation={mode() === "none" ? undefined : "horizontal"}
      data-slot="tag-group"
      class={cn("flex flex-wrap items-center gap-1.5", props.class)}
      {...rest}
    >
      <Show when={props.items.length} fallback={<span class="text-ui-sm text-muted-foreground">{props.emptyText}</span>}>
        <For each={props.items}>
          {(item) => {
            const isSelected = () => selected().includes(item.id);
            return (
              <div
                ref={(el) => refs.set(item.id, el)}
                role={mode() === "none" ? "listitem" : "option"}
                aria-selected={mode() === "none" ? undefined : isSelected() ? "true" : "false"}
                aria-disabled={item.disabled ? "true" : undefined}
                tabindex={item.disabled ? undefined : tabStop() === item.id ? 0 : -1}
                data-disabled={item.disabled ? "" : undefined}
                data-selected={isSelected() ? "" : undefined}
                data-slot="tag"
                class={cn(
                  tagVariants({ size: props.size, color: item.color ?? "default", selectable: mode() !== "none" }),
                  isSelected() && "bg-foreground text-background shadow-none focus-gap-foreground focus-key:focus-border-solid",
                  props.onRemove && "pe-0.5",
                  itemExitMotion,
                )}
                onFocus={() => setFocusId(item.id)}
                onClick={() => toggle(item.id)}
                onKeyDown={(e) => onKey(e, item.id)}
              >
                <span class="truncate">{item.label}</span>
                <Show when={props.onRemove && !item.disabled}>
                  <button
                    type="button"
                    tabindex={-1}
                    aria-label={(props.removeLabel ?? ((t: string) => `Remove ${t}`))(textOf(item))}
                    class="grid size-4 shrink-0 cursor-pointer place-items-center rounded-sm opacity-64 hover:bg-foreground/10 hover:opacity-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      remove(item.id);
                    }}
                  >
                    <XIcon />
                  </button>
                </Show>
              </div>
            );
          }}
        </For>
      </Show>
    </div>
  );
}
