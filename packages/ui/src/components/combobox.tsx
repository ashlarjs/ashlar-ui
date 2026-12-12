import { Combobox as KCombobox, type ComboboxRootProps } from "@kobalte/core/combobox";
import type { JSX } from "@solidjs/web";
import { Show, omit, useContext } from "solid-js";
import { ControlSizeContext, useControlSize, type ControlSize } from "@ashlar-ui/core/control-size";
import { CheckIcon, ChevronsUpDownIcon, SearchIcon, XIcon } from "../icons";
import { createOverlayState, type OverlayStateProps } from "../lib/presence";
import { PopupGlide } from "../lib/glide";
import { cn, type KobalteAttrs } from "../lib/utils";
import { useField, useFieldControl } from "./field";
import { listboxContentClass, selectItemVariants } from "./select";

/*
 * Combobox: a text input that filters a listbox. Options are data, like Select; typing narrows
 * them, the chevron opens the full list, and a clear button appears once something is chosen.
 *
 *   <Combobox options={frameworks} optionValue="value" optionTextValue="label" optionLabel="label" placeholder="Search…">
 *     <ComboboxInput />
 *     <ComboboxContent />
 *   </Combobox>
 */

// The input well per size: well, input text, [button box, icon px].
const wellSizes: Record<ControlSize, { well: string; text: string; button: string; icon: number }> = {
  xs: { well: "h-6 gap-1 frame-control-sm frame-inset-0.5 ps-2 pe-0.5", text: "text-ui-xs", button: "size-5", icon: 12 },
  sm: { well: "h-7 gap-1.5 frame-control-md frame-inset-0.5 ps-2.5 pe-1", text: "text-ui", button: "size-6", icon: 14 },
  default: { well: "h-8 gap-1.5 frame-control frame-inset-1 ps-2.5 pe-1", text: "text-ui", button: "size-6", icon: 14 },
  lg: { well: "h-9 gap-2 frame-control frame-inset-1 ps-3 pe-1", text: "text-ui-lg", button: "size-7", icon: 14 },
};

/** The inset well shared by Combobox and MultiSelect. */
export const comboboxWellClass =
  "relative flex w-full min-w-48 items-center bg-background shadow-well transition-[box-shadow,background-color] duration-instant focus-within:ring-2 focus-within:ring-ring data-disabled:pointer-events-none data-disabled:opacity-64 data-invalid:ring-2 data-invalid:ring-destructive/30 dark:bg-input/32";

/** Small square button inside the well (clear, open). */
export const wellButtonClass =
  "flex shrink-0 cursor-pointer items-center justify-center rounded-inner text-muted-foreground outline-none transition-colors duration-instant hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

export type ComboboxProps<Option, OptGroup = never> = ComboboxRootProps<Option, OptGroup> & {
  children?: JSX.Element;
  /** Sizes the input and the rows together. */
  size?: ControlSize;
  /** Marks the well invalid. Inside an invalid Field this is on already. */
  invalid?: boolean;
};

export function Combobox<Option, OptGroup = never>(props: ComboboxProps<Option, NoInfer<OptGroup>>) {
  const outer = useContext(ControlSizeContext);
  const field = useField();
  const rest = omit(
    props as ComboboxProps<Option, OptGroup> & { itemComponent?: unknown },
    "size",
    "invalid",
    "itemComponent",
    "gutter",
    "sameWidth",
    "defaultFilter",
    "allowsEmptyCollection",
  );
  const state = createOverlayState(props as OverlayStateProps);
  const ItemComponent = (p: { item: { rawValue: Option; textValue: string } & object }) =>
    (props.itemComponent as ((p: unknown) => JSX.Element) | undefined)?.(p) ?? <ComboboxItem item={p.item}>{p.item.textValue}</ComboboxItem>;
  return (
    <ControlSizeContext value={props.size ?? outer}>
      <KCombobox
        gutter={props.gutter ?? 6}
        sameWidth={props.sameWidth ?? true}
        defaultFilter={props.defaultFilter ?? "contains"}
        // Keep the popup open with "No results" rather than closing it under the typist.
        allowsEmptyCollection={props.allowsEmptyCollection ?? true}
        validationState={props.invalid || field?.invalid() ? "invalid" : undefined}
        disabled={field?.disabled()}
        required={field?.required()}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        itemComponent={ItemComponent as any}
        {...(rest as any)}
        open={state.open()}
        onOpenChange={state.setOpen}
        forceMount={state.forceMount()}
      />
    </ControlSizeContext>
  );
}

export type ComboboxInputProps = KobalteAttrs<JSX.InputHTMLAttributes<HTMLInputElement>> & {
  size?: ControlSize;
  /** Leading magnifier. Default true. */
  showSearchIcon?: boolean;
  /** Clear button once something is chosen. Default true. */
  showClear?: boolean;
  /** Chevron that opens the full list. Default true. */
  showTrigger?: boolean;
  clearLabel?: string;
  triggerLabel?: string;
};

/** The searchable input in an inset well, with clear and open buttons. */
export function ComboboxInput(props: ComboboxInputProps) {
  const size = useControlSize(() => props.size);
  const field = useFieldControl();
  const c = () => wellSizes[size()];
  const rest = omit(props, "class", "size", "showSearchIcon", "showClear", "showTrigger", "clearLabel", "triggerLabel");
  return (
    <KCombobox.Control<unknown> data-slot="combobox-input-group" data-size={size()} class={cn(comboboxWellClass, c().well, props.class)}>
      {(state) => (
        <>
          <Show when={props.showSearchIcon !== false}>
            <SearchIcon size={size() === "xs" ? 14 : 16} class="shrink-0 text-muted-foreground" />
          </Show>
          <KCombobox.Input
            data-slot="combobox-input"
            id={field.id}
            aria-describedby={field["aria-describedby"]}
            class={cn("h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground/72", c().text)}
            {...(rest as any)}
          />
          <Show when={props.showClear !== false && state.selectedOptions().length > 0}>
            <button
              type="button"
              data-slot="combobox-clear"
              aria-label={props.clearLabel ?? "Clear selection"}
              class={cn(wellButtonClass, "animate-pop", c().button)}
              onClick={() => state.clear()}
            >
              <XIcon size={c().icon} />
            </button>
          </Show>
          <Show when={props.showTrigger !== false}>
            <KCombobox.Trigger data-slot="combobox-trigger" aria-label={props.triggerLabel ?? "Show options"} class={cn(wellButtonClass, c().button)}>
              <KCombobox.Icon class="flex">
                <ChevronsUpDownIcon size={size() === "xs" ? 14 : 16} />
              </KCombobox.Icon>
            </KCombobox.Trigger>
          </Show>
        </>
      )}
    </KCombobox.Control>
  );
}

export type ComboboxContentProps = KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>> & {
  /** Shown when the filter leaves nothing. Default "No results". */
  emptyText?: JSX.Element;
};

export function ComboboxContent(props: ComboboxContentProps) {
  const size = useControlSize<ControlSize>(() => undefined);
  const rest = omit(props, "class", "emptyText");
  return (
    <KCombobox.Portal>
      <KCombobox.Content
        data-slot="combobox-content"
        class={cn(listboxContentClass(size()), "origin-(--kb-combobox-content-transform-origin)", props.class)}
        {...rest}
      >
        <PopupGlide highlight class="bg-accent" />
        <KCombobox.Listbox class="peer scroll-fade-y max-h-[min(20rem,var(--kb-popper-content-available-height))] overflow-y-auto overscroll-contain p-1 outline-none [scrollbar-width:none] empty:p-0 [&::-webkit-scrollbar]:hidden" />
        <p data-slot="combobox-empty" class="hidden px-3 py-6 text-center text-ui text-muted-foreground peer-empty:block">
          {props.emptyText ?? "No results"}
        </p>
      </KCombobox.Content>
    </KCombobox.Portal>
  );
}

export type ComboboxItemProps = KobalteAttrs<JSX.HTMLAttributes<HTMLLIElement>> & {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  item: any;
};

export function ComboboxItem(props: ComboboxItemProps) {
  const size = useControlSize<ControlSize>(() => undefined);
  const rest = omit(props, "class", "children", "item");
  return (
    <KCombobox.Item data-slot="combobox-item" data-size={size()} item={props.item} class={cn(selectItemVariants({ size: size() }), props.class)} {...(rest as any)}>
      <KCombobox.ItemLabel class="flex flex-1 items-center gap-2 truncate">{props.children}</KCombobox.ItemLabel>
      <KCombobox.ItemIndicator class={cn("absolute flex text-foreground", size() === "xs" ? "end-1.5" : size() === "lg" ? "end-2.5" : "end-2")}>
        <CheckIcon />
      </KCombobox.ItemIndicator>
    </KCombobox.Item>
  );
}

/** A group heading, for `sectionComponent`. */
export function ComboboxLabel(props: KobalteAttrs<JSX.HTMLAttributes<HTMLLIElement>>) {
  const rest = omit(props, "class");
  return <KCombobox.Section data-slot="combobox-label" class={cn("px-2 pt-1.5 pb-1 text-ui-sm font-medium text-muted-foreground", props.class)} {...rest} />;
}

export const ComboboxHiddenSelect = KCombobox.HiddenSelect;
