import { For, Show, createSignal, createUniqueId, untrack } from "solid-js";
import { XIcon } from "../icons";
import { itemExitMotion } from "../lib/motion";
import { removeWithExit } from "../lib/presence";
import { cn, composing } from "../lib/utils";
import { useField, useFieldControl } from "./field";
import { useLabels } from "./locale-provider";
import type { UiMessages } from "./locale-provider";

/*
 * TagInput: free-form values that become chips. Enter, comma (and space with `splitOnSpace`)
 * add what was typed; pasted lists split at once. Backspace on an empty field marks the last chip,
 * a second press removes it; ← and → walk the chips.
 */

export type TagInputProps = {
  value?: string[];
  defaultValue?: string[];
  onChange?: (tags: string[]) => void;
  /** Checks a value before it becomes a chip; a message keeps it in the field and shows under it. */
  validate?: (tag: string) => true | string;
  /** Cleans a value first. Default trim. */
  normalize?: (tag: string) => string;
  /** Also split on spaces: right for emails and single words. */
  splitOnSpace?: boolean;
  /** At most this many chips; shows "3/10" under the field. */
  max?: number;
  /** A circle with the first letter on every chip, for people. */
  avatar?: boolean;
  /** Default "Add…", then "Add more…". */
  placeholder?: string;
  /** One hidden input per chip. */
  name?: string;
  disabled?: boolean;
  invalid?: boolean;
  labels?: Partial<UiMessages["tagInput"]>;
  class?: string;
  "aria-label"?: string;
};

export function TagInput(props: TagInputProps) {
  const labels = useLabels("tagInput", () => props.labels);
  const field = useField();
  const control = useFieldControl();
  const id = createUniqueId();
  const [inner, setInner] = createSignal<string[]>(untrack(() => props.value ?? props.defaultValue ?? []));
  const tags = () => props.value ?? inner();
  const [text, setText] = createSignal("");
  const [error, setError] = createSignal<string | null>(null);
  const [marked, setMarked] = createSignal<number | null>(null);
  const [announce, setAnnounce] = createSignal("");
  const disabled = () => props.disabled || field?.disabled();
  const full = () => props.max !== undefined && tags().length >= props.max;
  let input!: HTMLInputElement;
  const chips: HTMLButtonElement[] = [];

  const commit = (next: string[]) => {
    setInner(next);
    props.onChange?.(next);
  };

  /** Adds each piece; returns what could not be added (kept in the field). */
  const add = (raw: string) => {
    const parts = raw.split(props.splitOnSpace ? /[\s,;，；、\n]+/ : /[,;，；、\n]+/);
    const next = [...tags()];
    const left: string[] = [];
    let message: string | null = null;
    for (const part of parts) {
      const tag = props.normalize ? props.normalize(part) : part.trim();
      if (!tag) continue;
      if (next.includes(tag)) continue;
      if (props.max !== undefined && next.length >= props.max) {
        left.push(tag);
        message = labels().limit(props.max);
        continue;
      }
      const ok = props.validate?.(tag) ?? true;
      if (ok !== true) {
        left.push(tag);
        message = ok;
        continue;
      }
      next.push(tag);
      setAnnounce(labels().added(tag));
    }
    if (next.length !== tags().length) commit(next);
    setError(message);
    setText(left.join(", "));
  };

  // The chip shrinks out first; by then other chips may have gone, so find it again by its text.
  const remove = (i: number) => {
    const tag = tags()[i];
    if (tag === undefined) return;
    setMarked(null);
    void removeWithExit(chips[i]?.parentElement, () => {
      const at = tags().indexOf(tag);
      if (at < 0) return;
      commit(tags().filter((_, j) => j !== at));
      setAnnounce(labels().removed(tag));
    });
  };

  const describedBy = () => [control["aria-describedby"], error() || props.max !== undefined ? `tag-${id}-hint` : ""].filter(Boolean).join(" ") || undefined;

  return (
    <div data-slot="tag-input" class={cn("flex min-w-56 flex-col gap-1.5", props.class)}>
      <div
        data-invalid={props.invalid || field?.invalid() || error() ? "" : undefined}
        data-disabled={disabled() ? "" : undefined}
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) {
            e.preventDefault();
            input.focus();
          }
        }}
        class="flex min-h-8 w-full cursor-text flex-wrap items-center gap-1 frame-lg frame-inset-1 bg-background py-1 ps-1 pe-2 shadow-well transition-[box-shadow] duration-instant focus-key-within:focus-border data-disabled:pointer-events-none data-disabled:opacity-64 data-invalid:ring-2 data-invalid:ring-destructive/30 dark:bg-input/32"
      >
        <For each={tags()}>
          {(tag, i) => (
            <span
              data-slot="tag-input-chip"
              data-marked={marked() === i() ? "" : undefined}
              class={"flex h-6 max-w-48 animate-pop items-center gap-1 frame-inner frame-inset-0.5 bg-card ps-2 pe-0.5 text-ui-sm font-medium shadow-raised transition-[box-shadow] duration-instant data-marked:shadow-[inset_0_0_0_1px_var(--focus-border)] " + itemExitMotion}
            >
              <Show when={props.avatar}>
                <span aria-hidden="true" class="-ms-1 grid size-4.5 shrink-0 place-items-center rounded-full bg-secondary text-ui-xs font-semibold uppercase">
                  {tag.charAt(0)}
                </span>
              </Show>
              <span class="truncate">{tag}</span>
              <button
                ref={(el) => (chips[i()] = el)}
                type="button"
                tabindex="-1"
                aria-label={labels().remove(tag)}
                disabled={disabled()}
                onClick={() => {
                  remove(i());
                  input.focus();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" || e.key === "Delete") {
                    e.preventDefault();
                    const at = i();
                    remove(at);
                    if (chips[at - 1] && at > 0) chips[at - 1]!.focus();
                    else input.focus();
                  } else if (e.key === "ArrowLeft" && i() > 0) chips[i() - 1]?.focus();
                  else if (e.key === "ArrowRight") (i() < tags().length - 1 ? chips[i() + 1] : input)?.focus();
                }}
                class="grid size-5 shrink-0 cursor-pointer place-items-center rounded-inner text-muted-foreground outline-none transition-colors duration-instant hover:bg-muted hover:text-foreground focus-key:focus-border"
              >
                <XIcon size={12} />
              </button>
            </span>
          )}
        </For>
        <input
          ref={input}
          id={control.id}
          aria-describedby={describedBy()}
          aria-invalid={error() || props.invalid || field?.invalid() ? "true" : undefined}
          aria-label={props["aria-label"]}
          disabled={disabled()}
          value={text()}
          placeholder={full() ? undefined : tags().length ? labels().addMore : (props.placeholder ?? labels().add)}
          onInput={(e) => {
            const v = e.currentTarget.value;
            setMarked(null);
            if (error()) setError(null);
            // Full-width separators too, so a Chinese or Japanese keyboard can split tags.
            if (!composing(e) && (/[,;，；、\n]/.test(v) || (props.splitOnSpace && /\s/.test(v)))) add(v);
            else setText(v);
          }}
          onPaste={(e) => {
            const pasted = e.clipboardData?.getData("text") ?? "";
            if (/[,;，；、\n]/.test(pasted) || (props.splitOnSpace && /\s/.test(pasted.trim()))) {
              e.preventDefault();
              add(text() + pasted);
            }
          }}
          onKeyDown={(e) => {
            if (composing(e)) return;
            const empty = e.currentTarget.value === "";
            if (e.key === "Enter" && !empty) {
              e.preventDefault();
              add(text());
            } else if (e.key === "Tab" && !empty) add(text());
            else if (e.key === "Escape" && !empty) {
              e.stopPropagation();
              setText("");
              setError(null);
            } else if (e.key === "Backspace" && empty && tags().length) {
              const last = tags().length - 1;
              if (marked() === last) remove(last);
              else setMarked(last);
            } else if (e.key === "ArrowLeft" && e.currentTarget.selectionStart === 0 && tags().length) {
              e.preventDefault();
              setMarked(null);
              chips[tags().length - 1]?.focus();
            } else setMarked(null);
          }}
          onBlur={() => setMarked(null)}
          class="h-6 min-w-24 flex-1 bg-transparent px-1.5 text-ui outline-none placeholder:text-muted-foreground/72"
        />
      </div>
      <Show when={error() || props.max !== undefined}>
        <div id={`tag-${id}-hint`} class="flex justify-between gap-3 text-ui-sm">
          <span role={error() ? "alert" : undefined} class="text-destructive-text">
            {error()}
          </span>
          <Show when={props.max !== undefined}>
            <span class="text-muted-foreground tabular-nums">
              {tags().length}/{props.max}
            </span>
          </Show>
        </div>
      </Show>
      <span aria-live="polite" class="sr-only">
        {announce()}
      </span>
      <Show when={props.name}>
        <For each={tags()}>{(tag) => <input type="hidden" name={props.name} value={tag} />}</For>
      </Show>
    </div>
  );
}
