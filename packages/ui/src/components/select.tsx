import { Select as KSelect, type SelectRootProps } from "@kobalte/core/select";
import type { JSX } from "@solidjs/web";
import { Show, createContext, createMemo, omit, onSettled, useContext } from "solid-js";
import { cva } from "class-variance-authority";
import { ControlSizeContext, useControlSize, type ControlSize } from "@ashlar-ui/core/control-size";
import { CheckIcon, ChevronsUpDownIcon } from "../icons";
import { createOverlayState, type OverlayStateProps } from "../lib/presence";
import { PopupGlide } from "../lib/glide";
import { popupMotion } from "../lib/motion";
import { cn, type KobalteAttrs } from "../lib/utils";
import { VirtualListboxContext, shouldVirtualize, useVirtualListbox } from "../lib/virtual-listbox";
import { useField, useFieldControl } from "./field";

/*
 * Select: a button that opens a listbox. Options are data (`options`), and each row renders
 * through `itemComponent`; without one, rows show the option's text.
 *
 *   <Select options={regions} optionValue="value" optionTextValue="label" placeholder="Region">
 *     <SelectTrigger><SelectValue /></SelectTrigger>
 *     <SelectContent />
 *   </Select>
 */

// Trigger heights match Button (xs 24, sm 28, default 32, lg 36).
export const selectTriggerVariants = cva(
  "inline-flex w-full min-w-36 cursor-pointer items-center gap-2 bg-card text-start shadow-raised transition-[box-shadow,background-color] duration-instant ease-out outline-none select-none hover:shadow-raised-hover focus-key:focus-border data-disabled:pointer-events-none data-disabled:opacity-64 data-expanded:shadow-raised-hover data-invalid:ring-2 data-invalid:ring-destructive/30 [&_svg]:shrink-0",
  {
    variants: {
      size: {
        xs: "h-6 gap-1.5 rounded-control-sm ps-2 pe-1.5 text-ui-xs [&_svg]:size-3",
        sm: "h-7 rounded-control-md ps-2.5 pe-2 text-ui-sm [&_svg]:size-3.5",
        default: "h-8 rounded-lg ps-2.5 pe-2 text-ui [&_svg]:size-3.5",
        lg: "h-9 rounded-lg ps-3 pe-2.5 text-ui-lg [&_svg]:size-4",
      },
    },
    defaultVariants: { size: "default" },
  },
);

export const selectItemVariants = cva(
  "relative flex cursor-default items-center gap-2 rounded-inner py-px outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-64 data-highlighted:bg-accent in-data-glide:data-highlighted:bg-transparent! [&_svg]:shrink-0",
  {
    variants: {
      size: {
        xs: "min-h-6 ps-1.5 pe-6 text-ui-xs [&_svg]:size-3",
        sm: "min-h-6 ps-2 pe-7 text-ui-sm [&_svg]:size-3.5",
        default: "min-h-6.5 ps-2 pe-7 text-ui [&_svg]:size-3.5",
        lg: "min-h-8 ps-2.5 pe-8 text-ui-lg [&_svg]:size-4",
      },
    },
    defaultVariants: { size: "default" },
  },
);

/** The popup's surface, shared by Select, Combobox and MultiSelect. */
export const listboxContentClass = (size: ControlSize) =>
  cn(
    "relative isolate z-50 max-h-(--kb-popper-content-available-height) min-w-(--kb-popper-anchor-width) overflow-hidden frame-inset-1 border border-border surface-overlay shadow-surface outline-none",
    popupMotion,
    size === "xs" ? "frame-control-sm" : size === "sm" ? "frame-control-md" : "frame-overlay",
  );

type OptionKey<O> = keyof Exclude<O, null> | ((option: Exclude<O, null>) => string | number);

/** Text for an option, from `optionTextValue` (a key or a function), else the option itself. */
export function optionText<O>(option: O, key?: OptionKey<O>): string {
  if (option == null) return "";
  if (typeof key === "function") return String(key(option as Exclude<O, null>));
  if (key != null && typeof option === "object") return String((option as Record<PropertyKey, unknown>)[key as PropertyKey]);
  return String(option);
}

const SelectTextContext = createContext<(option: unknown) => string>((o) => optionText(o));
// Kobalte names the trigger only from an aria-label on the trigger itself, so the root hands its label down.
const SelectLabelContext = createContext<() => string | undefined>(() => undefined);

/**
 * Naming props for a select trigger. Kobalte points the trigger's aria-labelledby at its value,
 * which would override a Field's <label for>, so the Field label is added to it; a Select's own
 * aria-label goes on the trigger. Either way it reads as "Model, Balanced".
 */
export function useSelectTriggerLabel() {
  const label = useContext(SelectLabelContext);
  const field = useField();
  return {
    get "aria-label"() {
      return label();
    },
    get "aria-labelledby"() {
      return label() ? undefined : field?.labelId;
    },
  };
}

// Kobalte's root props are a union over single and multiple selection; keep them as is.
export type SelectProps<Option, OptGroup = never> = SelectRootProps<Option, OptGroup> & {
  children?: JSX.Element;
  /** Sizes the trigger and the rows together. */
  size?: ControlSize;
  /** Marks the trigger invalid (destructive ring). Inside an invalid Field this is on already. */
  invalid?: boolean;
  /** Accessible name when there is no visible label. Goes on the trigger, followed by the current value. */
  "aria-label"?: string;
  /** Render only the rows in view. Default: on past 100 options. */
  virtualized?: boolean;
};

/** Row height per size, the virtualizer's first guess before it measures. */
export const listboxRowEstimate = (size: ControlSize) => (size === "lg" ? 32 : size === "default" ? 26 : 24);

export function Select<Option, OptGroup = never>(props: SelectProps<Option, NoInfer<OptGroup>>) {
  const outer = useContext(ControlSizeContext);
  const field = useField();
  const text = (o: unknown) => optionText(o, props.optionTextValue as OptionKey<unknown>);
  const rest = omit(props as SelectProps<Option, OptGroup> & { itemComponent?: unknown }, "size", "invalid", "itemComponent", "gutter", "sameWidth", "aria-label", "virtualized");
  const state = createOverlayState(props as OverlayStateProps);
  const ItemComponent = (p: { item: { rawValue: Option; textValue: string } & object }) =>
    (props.itemComponent as ((p: unknown) => JSX.Element) | undefined)?.(p) ?? <SelectItem item={p.item}>{p.item.textValue}</SelectItem>;
  const virtualized = createMemo(() => shouldVirtualize(props.virtualized, props.options, props.optionGroupChildren));
  const virtual = {
    enabled: virtualized,
    item: (node: never) => ItemComponent({ item: node }),
    section: (node: never) => (props.sectionComponent as ((p: unknown) => JSX.Element) | undefined)?.({ section: node }),
  };
  return (
    <ControlSizeContext value={props.size ?? outer}>
      <VirtualListboxContext value={virtual}>
      <SelectTextContext value={text}>
        <SelectLabelContext value={() => props["aria-label"]}>
        <KSelect
          gutter={props.gutter ?? 6}
          sameWidth={props.sameWidth ?? true}
          validationState={props.invalid || field?.invalid() ? "invalid" : undefined}
          disabled={field?.disabled()}
          required={field?.required()}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          itemComponent={ItemComponent as any}
          {...(rest as any)}
          virtualized={virtualized()}
          open={state.open()}
          onOpenChange={state.setOpen}
          forceMount={state.forceMount()}
        />
        </SelectLabelContext>
      </SelectTextContext>
      </VirtualListboxContext>
    </ControlSizeContext>
  );
}

export type SelectTriggerProps = KobalteAttrs<JSX.ButtonHTMLAttributes<HTMLButtonElement>> & { size?: ControlSize };

export function SelectTrigger(props: SelectTriggerProps) {
  const size = useControlSize(() => props.size);
  const field = useFieldControl();
  const naming = useSelectTriggerLabel();
  const rest = omit(props, "class", "size", "children");
  return (
    <KSelect.Trigger
      data-slot="select-trigger"
      {...naming}
      data-size={size()}
      id={field.id}
      aria-describedby={field["aria-describedby"]}
      class={cn(selectTriggerVariants({ size: size() }), props.class)}
      {...(rest as any)}
    >
      {props.children}
      <KSelect.Icon class="ms-auto flex text-muted-foreground">
        <ChevronsUpDownIcon />
      </KSelect.Icon>
    </KSelect.Trigger>
  );
}

export type SelectValueProps<Option> = Omit<KobalteAttrs<JSX.HTMLAttributes<HTMLSpanElement>>, "children"> & {
  /** Renders the selection; defaults to the selected option's text. */
  children?: (state: { selectedOption: () => Option; selectedOptions: () => Option[] }) => JSX.Element;
};

export function SelectValue<Option = unknown>(props: SelectValueProps<Option>) {
  const text = useContext(SelectTextContext);
  const rest = omit(props, "class", "children");
  // The first label just shows; later picks roll the new label into place.
  let ready = false;
  onSettled(() => {
    ready = true;
  });
  return (
    <KSelect.Value<Option>
      data-slot="select-value"
      class={cn("flex-1 truncate text-start data-placeholder-shown:text-muted-foreground", props.class)}
      {...rest}
    >
      {(state) => {
        if (props.children) return props.children(state);
        const label = createMemo(() => text(state.selectedOption()));
        return (
          <Show when={label()} keyed>
            {(value) => <span class={cn("block truncate", ready && "animate-roll-in")}>{value}</span>}
          </Show>
        );
      }}
    </KSelect.Value>
  );
}

export type SelectContentProps = KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>>;

export function SelectContent(props: SelectContentProps) {
  const size = useControlSize<ControlSize>(() => undefined);
  const rest = omit(props, "class");
  const virtual = useVirtualListbox(() => listboxRowEstimate(size()));
  return (
    <KSelect.Portal>
      <KSelect.Content
        data-slot="select-content"
        class={cn(listboxContentClass(size()), "origin-(--kb-select-content-transform-origin)", props.class)}
        {...rest}
      >
        <PopupGlide highlight class="bg-accent" />
        <KSelect.Listbox ref={virtual.ref} scrollToItem={virtual.scrollToItem} class="scroll-fade-y max-h-[min(20rem,var(--kb-popper-content-available-height))] overflow-y-auto overscroll-contain p-1 outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {virtual.children}
        </KSelect.Listbox>
      </KSelect.Content>
    </KSelect.Portal>
  );
}

export type SelectItemProps = KobalteAttrs<JSX.HTMLAttributes<HTMLLIElement>> & {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  item: any;
};

export function SelectItem(props: SelectItemProps) {
  const size = useControlSize<ControlSize>(() => undefined);
  const rest = omit(props, "class", "children", "item");
  return (
    <KSelect.Item data-slot="select-item" data-size={size()} item={props.item} class={cn(selectItemVariants({ size: size() }), props.class)} {...(rest as any)}>
      <KSelect.ItemLabel class="flex flex-1 items-center gap-2 truncate">{props.children}</KSelect.ItemLabel>
      <KSelect.ItemIndicator class={cn("absolute flex text-foreground", size() === "xs" ? "end-1.5" : size() === "lg" ? "end-2.5" : "end-2")}>
        <CheckIcon />
      </KSelect.ItemIndicator>
    </KSelect.Item>
  );
}

/** A group heading, for `sectionComponent`. */
export function SelectLabel(props: KobalteAttrs<JSX.HTMLAttributes<HTMLLIElement>>) {
  const rest = omit(props, "class");
  return <KSelect.Section data-slot="select-label" class={cn("px-2 pt-1.5 pb-1 text-ui-sm text-muted-foreground", props.class)} {...rest} />;
}

export const SelectHiddenSelect = KSelect.HiddenSelect;

/** Controlled, single choice for compact filters and settings. */
export function ChoiceSelect<T extends number | string>(props: {
  options: readonly { value: T; label: string }[];
  value: T;
  label: string;
  id?: string;
  disabled?: boolean;
  class?: string;
  onChange: (value: T) => void;
}) {
  const options = createMemo(() =>
    props.options.map((item) => ({ ...item, key: `choice-${item.value}` })),
  );
  return (
    <Select
      options={options()}
      optionValue="key"
      optionTextValue="label"
      value={options().find((item) => item.value === props.value) ?? null}
      disabled={props.disabled}
      onChange={(item) => {
        if (item) props.onChange(item.value);
      }}
    >
      <SelectTrigger
        id={props.id}
        size="sm"
        aria-label={props.label}
        class={cn("min-w-0 text-foreground", props.class)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent />
    </Select>
  );
}
