import { Combobox as KCombobox, type ComboboxRootProps } from "@kobalte/core/combobox";
import type { JSX } from "@solidjs/web";
import { For, omit } from "solid-js";
import { useControlSize, type ControlSize } from "@ashlar-ui/core/control-size";
import { ChevronsUpDownIcon, XIcon } from "../icons";
import { itemExitMotion } from "../lib/motion";
import { removeWithExit } from "../lib/presence";
import { cn, type KobalteAttrs } from "../lib/utils";
import { Combobox, comboboxWellClass, wellButtonClass } from "./combobox";
import { useFieldControl } from "./field";
import { optionText } from "./select";
import { useLabels } from "./locale-provider";

/*
 * MultiSelect: a Combobox in multiple mode. Picks show as removable chips in the well, the
 * input trails them, and Backspace in the empty input removes the last chip.
 *
 *   <MultiSelect options={tags} optionValue="value" optionTextValue="label" optionLabel="label">
 *     <MultiSelectTrigger placeholder="Add tags…" />
 *     <ComboboxContent />
 *   </MultiSelect>
 */

type MultiSelectSize = "sm" | "default" | "lg";

// Well heights match Button (sm 28, default 32, lg 36) while it holds one row of chips.
const sizeClass: Record<MultiSelectSize, { well: string; chip: string; remove: string; input: string; trigger: string }> = {
  sm: { well: "frame-control-md frame-inset-0.5 min-h-7 py-0.5 ps-0.5 pe-7", chip: "h-6 ps-2 text-ui-sm", remove: "size-5", input: "h-6 text-ui", trigger: "top-0.5 end-0.5 size-6" },
  default: { well: "frame-lg frame-inset-1 min-h-8 py-1 ps-1 pe-8", chip: "h-6 ps-2 text-ui-sm", remove: "size-5", input: "h-6 text-ui", trigger: "top-1 end-1 size-6" },
  lg: { well: "frame-lg frame-inset-1 min-h-9 py-1 ps-1 pe-9", chip: "h-7 ps-2.5 text-ui", remove: "size-6", input: "h-7 text-ui-lg", trigger: "top-1 end-1 size-7" },
};

export type MultiSelectProps<Option, OptGroup = never> = Omit<ComboboxRootProps<Option, OptGroup>, "multiple" | "value" | "defaultValue" | "onChange"> & {
  value?: Option[];
  defaultValue?: Option[];
  onChange?: (value: Option[]) => void;
  children?: JSX.Element;
  /** Sizes the well, its chips and the rows. An `xs` from a Field maps to `sm`. */
  size?: ControlSize;
  invalid?: boolean;
};

export function MultiSelect<Option, OptGroup = never>(props: MultiSelectProps<Option, NoInfer<OptGroup>>) {
  // Keep the list open between picks unless asked otherwise.
  return <Combobox<Option, OptGroup> multiple closeOnSelection={false} removeOnBackspace {...(props as any)} />;
}

export type MultiSelectTriggerProps = KobalteAttrs<JSX.InputHTMLAttributes<HTMLInputElement>> & {
  size?: ControlSize;
  /** Text for a chip; defaults to the option's `label`, else its `value`, else the option. */
  renderChip?: (option: any) => JSX.Element;
  removeLabel?: (text: string) => string;
  triggerLabel?: string;
};

function chipText(option: unknown) {
  if (option && typeof option === "object") {
    const o = option as Record<string, unknown>;
    if ("label" in o) return String(o.label);
    if ("value" in o) return String(o.value);
  }
  return optionText(option);
}

/** The inset well with the chosen values as raised chips and the search input after them. */
export function MultiSelectTrigger(props: MultiSelectTriggerProps) {
  const labels = useLabels("multiSelect");
  const inherited = useControlSize<ControlSize>(() => props.size);
  const size = (): MultiSelectSize => (inherited() === "xs" ? "sm" : (inherited() as MultiSelectSize));
  const c = () => sizeClass[size()];
  const field = useFieldControl();
  const rest = omit(props, "class", "size", "renderChip", "removeLabel", "triggerLabel", "placeholder");
  return (
    <KCombobox.Control<unknown>
      data-slot="multi-select-trigger"
      data-size={size()}
      class={cn(comboboxWellClass, "min-w-56 flex-wrap gap-1", c().well, props.class)}
    >
      {(state) => (
        <>
          <For each={state.selectedOptions()}>
            {(option) => (
              <span
                data-slot="multi-select-chip"
                class={cn("flex max-w-48 animate-pop items-center gap-1 frame-inner frame-inset-0.5 bg-card pe-0.5 font-medium shadow-raised", itemExitMotion, c().chip)}
              >
                <span class="truncate">{props.renderChip ? props.renderChip(option) : chipText(option)}</span>
                <button
                  type="button"
                  aria-label={props.removeLabel ? props.removeLabel(chipText(option)) : `Remove ${chipText(option)}`}
                  class={cn(wellButtonClass, "hover:bg-muted", c().remove)}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={(e) => void removeWithExit(e.currentTarget.parentElement, () => state.remove(option))}
                >
                  <XIcon size={12} />
                </button>
              </span>
            )}
          </For>
          <KCombobox.Input
            data-slot="multi-select-input"
            id={field.id}
            aria-describedby={field["aria-describedby"]}
            placeholder={state.selectedOptions().length ? undefined : props.placeholder}
            class={cn("min-w-16 flex-1 bg-transparent px-2 outline-none placeholder:text-muted-foreground/72", c().input)}
            {...(rest as any)}
          />
          <KCombobox.Trigger aria-label={props.triggerLabel ?? labels().showOptions} class={cn(wellButtonClass, "absolute", c().trigger)}>
            <ChevronsUpDownIcon size={16} />
          </KCombobox.Trigger>
        </>
      )}
    </KCombobox.Control>
  );
}

export { ComboboxContent as MultiSelectContent, ComboboxItem as MultiSelectItem } from "./combobox";
