import { createSignal, createUniqueId, Show } from "solid-js";
import { Button } from "./button";
import { InlineDiff, type InlineDiffProps } from "./inline-diff";
import { Textarea } from "./textarea";

export type ExtractionFieldProps = Omit<InlineDiffProps, "labels"> & {
  label: string;
  source: string;
  onSource: (field: HTMLTextAreaElement) => void;
  labels: InlineDiffProps["labels"] & { changes: string; undo: string };
};

/** A transcription and its provenance. Compare against the imported value on demand. */
export function ExtractionField(props: ExtractionFieldProps) {
  const id = createUniqueId();
  let field!: HTMLTextAreaElement;
  const [open, setOpen] = createSignal(false);
  const [last, remember] = createSignal<{ before: string; after: string }>();
  const changed = () => props.original !== props.value;
  const canUndo = () => last()?.after === props.value;
  function restore(value: string) {
    remember({ before: props.value, after: value });
    props.onChange(value);
    if (value === props.original) field.focus();
  }
  return (
    <div data-slot="extraction-field" class="grid min-w-0 gap-1">
      <div class="flex flex-wrap items-center justify-between gap-x-2">
        <label for={id} class="font-medium">
          {props.label}
        </label>
        <Button
          type="button"
          variant="link"
          size="sm"
          data-source=""
          class="h-auto min-h-7 min-w-0 shrink px-1 text-ui-sm whitespace-normal text-muted-foreground [overflow-wrap:anywhere]"
          onClick={() => props.onSource(field)}
        >
          {props.source} <span aria-hidden="true">↗</span>
        </Button>
      </div>
      <Textarea
        id={id}
        ref={field}
        disabled={props.disabled}
        maxlength={props.maxLength}
        value={props.value}
        onInput={(event) => {
          remember(undefined);
          props.onChange(event.currentTarget.value);
        }}
      />
      <Show when={changed() || canUndo()}>
        <div class="flex flex-wrap items-center justify-between gap-1">
          <Show when={changed()}>
            <Button
              type="button"
              variant="link"
              size="sm"
              class="px-1 text-ui-sm"
              data-review-toggle=""
              aria-expanded={open() ? "true" : "false"}
              onClick={() => setOpen(!open())}
            >
              {props.labels.changes} <span aria-hidden="true">{open() ? "−" : "+"}</span>
            </Button>
          </Show>
          <Show when={canUndo()}>
            <Button
              type="button"
              variant="link"
              size="sm"
              class="px-1 text-ui-sm"
              data-revert-undo=""
              disabled={props.disabled}
              onClick={() => {
                const previous = last();
                if (!previous || previous.after !== props.value) return;
                remember(undefined);
                props.onChange(previous.before);
                field.focus();
              }}
            >
              {props.labels.undo}
            </Button>
          </Show>
        </div>
        <Show when={open() && changed()}>
          <InlineDiff
            original={props.original}
            value={props.value}
            labels={props.labels}
            disabled={props.disabled}
            maxLength={props.maxLength}
            onChange={restore}
          />
        </Show>
      </Show>
    </div>
  );
}
