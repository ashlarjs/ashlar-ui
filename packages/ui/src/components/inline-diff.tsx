import { createMemo, createSignal, For, Show } from "solid-js";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { useLabels, type UiMessages } from "./locale-provider";

type Span = { before: string; after: string; start: number };

// Keep formulae and grapheme clusters intact. Never normalize the user's source.
function tokens(text: string) {
  const parts: string[] = [];
  const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  const chunks = text.split(
    /(\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$|\$(?:\\.|[^$\\\n])+\$|[\p{Script=Latin}\p{M}]+|\d+)/gu,
  );
  for (const [i, chunk] of chunks.entries()) {
    if (!chunk) continue;
    if (i % 2) parts.push(chunk);
    else for (const { segment } of graphemes.segment(chunk)) parts.push(segment);
  }
  return parts;
}

/** Offsets point into the current value, including for pure deletions. */
export function diffText(original: string, value: string): Span[] {
  if (original === value) return [{ before: original, after: value, start: 0 }];
  const a = tokens(original),
    b = tokens(value);
  let i = 0,
    j = 0,
    n = a.length,
    m = b.length;
  while (i < n && j < m && a[i] === b[j]) {
    i++;
    j++;
  }
  while (n > i && m > j && a[n - 1] === b[m - 1]) {
    n--;
    m--;
  }
  const spans: Span[] = [];
  let start = 0;
  function append(before: string, after: string) {
    if (!before && !after) return;
    const last = spans.at(-1);
    if (last && (last.before === last.after) === (before === after)) {
      last.before += before;
      last.after += after;
    } else spans.push({ before, after, start });
    start += after.length;
  }
  const prefix = a.slice(0, i).join("");
  append(prefix, prefix);
  // Bound memory on unrelated long passages. Fall back to one reversible replacement.
  const width = m - j + 1;
  if (n === i || m === j || (n - i + 1) * width > 300_000) {
    append(a.slice(i, n).join(""), b.slice(j, m).join(""));
  } else {
    const lengths = new Uint16Array((n - i + 1) * width);
    const at = (x: number, y: number) => (n - x) * width + m - y;
    for (let x = n - 1; x >= i; x--) {
      for (let y = m - 1; y >= j; y--) {
        lengths[at(x, y)] =
          a[x] === b[y]
            ? 1 + lengths[at(x + 1, y + 1)]
            : Math.max(lengths[at(x + 1, y)], lengths[at(x, y + 1)]);
      }
    }
    while (i < n || j < m) {
      if (i < n && j < m && a[i] === b[j]) append(a[i++], b[j++]);
      else if (j === m || (i < n && lengths[at(i + 1, j)] >= lengths[at(i, j + 1)]))
        append(a[i++], "");
      else append("", b[j++]);
    }
  }
  const suffix = a.slice(n).join("");
  append(suffix, suffix);
  return spans;
}

export type InlineDiffProps = {
  /** The unchanged source. */
  original: string;
  /** The current text. */
  value: string;
  disabled?: boolean;
  /** Blocks a restore that would make the text longer than this. */
  maxLength?: number;
  onChange: (value: string) => void;
  /** Strings for translation. */
  labels?: Partial<UiMessages["inlineDiff"]>;
  class?: string;
};

/** Line breaks have no ink of their own, so a changed one shows a mark. */
function Changed(props: { text: string }) {
  return (
    <For each={props.text.split(/(?=\r?\n)/)}>
      {(line) => (
        <>
          <Show when={/^\r?\n/.test(line)}>
            <span aria-hidden="true">↵</span>
          </Show>
          {line}
        </>
      )}
    </For>
  );
}

/** Select one edit, then explicitly restore it. The caller owns acceptance and history. */
export function InlineDiff(props: InlineDiffProps) {
  const labels = useLabels("inlineDiff", () => props.labels);
  const parts = createMemo(() => diffText(props.original, props.value));
  const changes = createMemo(() => parts().filter((part) => part.before !== part.after));
  const [selection, select] = createSignal<Span>();
  const active = () => {
    const selected = selection();
    return selected && changes().includes(selected) ? selected : changes()[0];
  };
  const restored = () => {
    const part = active();
    return part
      ? props.value.slice(0, part.start) +
          part.before +
          props.value.slice(part.start + part.after.length)
      : props.value;
  };
  const tooLong = () => restored().length > (props.maxLength ?? Infinity);
  return (
    <div
      data-slot="inline-diff"
      class={cn("min-w-0 rounded-lg bg-muted/50 px-3 py-2 text-ui", props.class)}
    >
      <div class="max-h-52 overflow-auto leading-7 whitespace-pre-wrap [overflow-wrap:anywhere]">
        <For each={parts()}>
          {(part) => (
            <Show when={part.before !== part.after} fallback={part.after}>
              <button
                type="button"
                class="inline min-h-6 min-w-6 max-w-full cursor-pointer rounded-sm text-start whitespace-pre-wrap outline-none motion-safe:transition-colors aria-pressed:bg-accent focus-key:focus-border"
                aria-pressed={active() === part ? "true" : "false"}
                onClick={() => select(part)}
              >
                <Show when={part.before}>
                  <del class="rounded-sm bg-destructive-subtle px-0.5 text-destructive-text">
                    <span class="sr-only">{labels().removed} </span>
                    <Changed text={part.before} />
                  </del>
                </Show>
                <Show when={part.after}>
                  <ins class="rounded-sm bg-success-subtle px-0.5 text-success-text underline decoration-dotted underline-offset-2">
                    <span class="sr-only">{labels().added} </span>
                    <Changed text={part.after} />
                  </ins>
                </Show>
              </button>
            </Show>
          )}
        </For>
      </div>
      <Show when={changes().length}>
        <div class="mt-1 flex flex-wrap items-center justify-between gap-1 text-ui-sm">
          <span role="status" class="tabular-nums text-muted-foreground">
            {changes().indexOf(active()) + 1} / {changes().length}
          </span>
          <Button
            data-restore=""
            type="button"
            size="sm"
            variant="link"
            disabled={props.disabled || tooLong()}
            onClick={() => props.onChange(restored())}
          >
            {labels().restore}
          </Button>
          <Show when={tooLong()}>
            <span role="status">{labels().tooLong}</span>
          </Show>
        </div>
      </Show>
    </div>
  );
}
