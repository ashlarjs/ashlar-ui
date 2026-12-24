import { createSignal, createUniqueId, Show } from "solid-js";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { InlineDiff, type InlineDiffProps } from "./inline-diff";
import { useLabels, type UiMessages } from "./locale-provider";
import { Textarea } from "./textarea";

export type ExtractionFieldProps = Omit<InlineDiffProps, "labels"> & {
  /** The visible field name. */
  label: string;
  /** A short reference to where the text came from, such as a page. */
  source: string;
  /** Shows the source. Keep the field to return focus to it. */
  onSource: (field: HTMLTextAreaElement) => void;
  /** Strings for translation, including the ones for the comparison. */
  labels?: Partial<UiMessages["extractionField"] & UiMessages["inlineDiff"]>;
};

/** A transcription and its provenance. Compare against the imported value on demand. */
export function ExtractionField(props: ExtractionFieldProps) {
  const labels = useLabels("extractionField", () => props.labels);
  const id = createUniqueId();
  const diffId = createUniqueId();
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
    <div data-slot="extraction-field" class={cn("grid min-w-0 gap-1", props.class)}>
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
              aria-controls={open() ? diffId : undefined}
              onClick={() => setOpen(!open())}
            >
              {labels().changes} <span aria-hidden="true">{open() ? "−" : "+"}</span>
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
              {labels().undo}
            </Button>
          </Show>
        </div>
        <Show when={open() && changed()}>
          <div id={diffId} class="min-w-0">
            <InlineDiff
              original={props.original}
              value={props.value}
              labels={props.labels}
              disabled={props.disabled}
              maxLength={props.maxLength}
              onChange={restore}
            />
          </div>
        </Show>
      </Show>
    </div>
  );
}
