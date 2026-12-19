import { Combobox as KCombobox, type ComboboxRootProps } from "@kobalte/core/combobox";
import type { JSX } from "@solidjs/web";
import {
  type Accessor,
  Errored,
  Loading,
  Show,
  action,
  affects,
  createContext,
  createMemo,
  createSignal,
  isPending,
  latest,
  omit,
  onCleanup,
  onFlush,
  onSettled,
  refresh,
  untrack,
  useContext,
} from "solid-js";
import { ControlSizeContext, useControlSize, type ControlSize } from "@ashlar-ui/core/control-size";
import { CheckIcon, ChevronsUpDownIcon, LoaderIcon, RefreshIcon, SearchIcon, XIcon } from "../icons";
import { createOverlayState, type OverlayStateProps } from "../lib/presence";
import { PopupGlide } from "../lib/glide";
import { cn, type KobalteAttrs } from "../lib/utils";
import { useField, useFieldControl } from "./field";
import { VirtualListboxContext, shouldVirtualize, useVirtualListbox } from "../lib/virtual-listbox";
import { listboxContentClass, listboxRowEstimate, selectItemVariants } from "./select";
import { useLabels } from "./locale-provider";

/*
 * Combobox: a text input that filters a listbox. Options are data, like Select; typing narrows
 * them, the chevron opens the full list, and a clear button appears once something is chosen.
 *
 * For remote or async search, pass `loadOptions` instead of `options`. Solid 2's async graph
 * owns the lifecycle: an async `createMemo` tracks the query (and any signals read before the
 * first `await`), aborts superseded requests in `onCleanup`, holds the previous options dimmed
 * (`data-pending`) via `isPending` while a new query is in flight, and handles initial load and
 * errors through `<Loading>` and `<Errored>` with a retry `action`.
 *
 *   <Combobox options={frameworks} optionValue="value" optionTextValue="label" optionLabel="label" placeholder="Search…">
 *     <ComboboxInput />
 *     <ComboboxContent />
 *   </Combobox>
 *
 *   <Combobox loadOptions={(q, signal) => api.search(q, { signal })} optionValue="id" optionTextValue="name" optionLabel="name">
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
  "relative flex w-full min-w-48 items-center bg-background shadow-well transition-[box-shadow,background-color] duration-instant focus-key-within:focus-border data-disabled:pointer-events-none data-disabled:opacity-64 data-invalid:ring-2 data-invalid:ring-destructive/30 dark:bg-input/32";

/** Small square button inside the well (clear, open). */
export const wellButtonClass =
  "flex shrink-0 cursor-pointer items-center justify-center rounded-inner text-muted-foreground outline-none transition-colors duration-instant hover:bg-secondary hover:text-foreground focus-key:focus-border";

/**
 * Fetches options for the current query. Signals read before the first `await` are tracked by
 * Solid 2's async graph, so changing them re-runs the query; honour `signal` to cancel superseded
 * requests.
 */
export type ComboboxLoadOptions<Option, OptGroup = never> = (
  query: string,
  signal: AbortSignal,
) => Promise<Array<Option | OptGroup>>;

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export type ComboboxProps<Option, OptGroup = never> = DistributiveOmit<ComboboxRootProps<Option, OptGroup>, "options"> & {
  /** Synchronous options, or omit when loading via `loadOptions`. */
  options?: Array<Option | OptGroup>;
  /**
   * Loads options asynchronously through Solid 2's async graph. Re-runs when the input text
   * changes (or any signal read before the first `await`); superseded requests are aborted via
   * `signal`. Previous options stay visible and interactive (`data-pending`) while a new query
   * is in flight.
   */
  loadOptions?: ComboboxLoadOptions<Option, OptGroup>;
  /**
   * With `loadOptions`: how long typing must pause before a request goes out, in ms. Default 150,
   * so a word is one request rather than one per letter (and an IME's interim letters send none).
   * Clearing the input asks at once. 0 asks on every keystroke.
   */
  loadDelay?: number;
  children?: JSX.Element;
  /** Sizes the input and the rows together. */
  size?: ControlSize;
  /** Marks the well invalid. Inside an invalid Field this is on already. */
  invalid?: boolean;
  /** Render only the rows in view. Default: on past 100 options. */
  virtualized?: boolean;
};

type AsyncOptionsResult<Option, OptGroup> =
  | { ok: true; options: Array<Option | OptGroup> }
  | { ok: false; error: unknown };

type ComboboxAsyncState = {
  /** The async memo returning the options for the current query. Suspends on first load; throws on error. */
  options: Accessor<Array<unknown> | undefined>;
  /** True while a subsequent query or retry is in flight (read inside `<Loading>`). */
  pending: Accessor<boolean>;
  /** Re-asks the async source via a Solid 2 `action` (`affects` + `refresh`). */
  retry: () => void;
};

const ComboboxAsyncContext = createContext<ComboboxAsyncState | null>(null);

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
    "options",
    "loadOptions",
    "loadDelay",
    "onInputChange",
    "virtualized",
  );
  const state = createOverlayState(props as OverlayStateProps);
  const isAsync = createMemo(() => typeof props.loadOptions === "function");

  const [query, setQuery] = createSignal("");

  // Single async source in Solid 2's graph. Signals read by `loadOptions` before its first `await`
  // are tracked automatically; superseded requests are aborted in `onCleanup` and dropped by the graph.
  const settled = createMemo((): Promise<AsyncOptionsResult<Option, OptGroup>> | undefined => {
    const loader = props.loadOptions;
    if (!loader) return undefined;
    const q = query();
    const controller = new AbortController();
    onCleanup(() => controller.abort());
    return loader(q, controller.signal).then(
      (options) => ({ ok: true, options }),
      (error: unknown) => ({ ok: false, error }),
    );
  });

  // Projection for `<Loading>` and `<Errored>` inside `ComboboxContent`: suspends on first load
  // and rethrows rejections so `<Errored>` catches them without unmounting `<ComboboxInput>`.
  const asyncOptions = createMemo(() => {
    const res = settled();
    if (!res) return undefined;
    if (!res.ok) throw res.error;
    return res.options;
  });

  // Projection for Kobalte's synchronous collection: `loadingValue: []` gives Kobalte a settled
  // array on initial mount (avoiding an untracked read of pending async in Kobalte's setup) and
  // holds previous options if a query fails so the input stays live while `<Errored>` renders.
  const kobalteOptions = createMemo<Array<Option | OptGroup>>(
    (prev) => {
      const res = settled();
      if (!res) return prev;
      return res.ok ? res.options : prev;
    },
    { loadingValue: [] },
  );

  // `refresh` alone re-asks quietly; `affects` makes the retry visible through `isPending`.
  const reask = action(function* () {
    affects(settled);
    refresh(settled);
  });

  const asyncState: ComboboxAsyncState = {
    options: asyncOptions,
    pending: () => isPending(() => settled()),
    retry: () => onFlush(() => void reask()),
  };

  // Superseded requests are aborted and dropped by the graph, but each still goes out: wait for a
  // pause in typing first.
  let loadTimer: ReturnType<typeof setTimeout> | undefined;
  onSettled(() => () => clearTimeout(loadTimer));
  const handleInputChange = (value: string) => {
    if (untrack(() => props.loadOptions)) {
      clearTimeout(loadTimer);
      const delay = untrack(() => props.loadDelay) ?? 150;
      // Start async work in its own flush so Kobalte's input value and open state commit immediately.
      if (value === "" || delay <= 0) onFlush(() => setQuery(value));
      else loadTimer = setTimeout(() => setQuery(value), delay);
    }
    untrack(() => props.onInputChange)?.(value);
  };

  const ItemComponent = (p: { item: { rawValue: Option; textValue: string } & object }) =>
    (props.itemComponent as ((p: unknown) => JSX.Element) | undefined)?.(p) ?? <ComboboxItem item={p.item}>{p.item.textValue}</ComboboxItem>;

  const renderRoot = (resolvedOptions: () => Array<Option | OptGroup>) => {
    const virtualized = createMemo(() => shouldVirtualize(props.virtualized, resolvedOptions(), props.optionGroupChildren));
    const virtual = {
      enabled: virtualized,
      item: (node: never) => ItemComponent({ item: node }),
      section: (node: never) => (props.sectionComponent as ((p: unknown) => JSX.Element) | undefined)?.({ section: node }),
    };
    return (
    <VirtualListboxContext value={virtual}>
    <KCombobox
      gutter={props.gutter ?? 6}
      sameWidth={props.sameWidth ?? true}
      // In async mode, `loadOptions` owns filtering; pass-through keeps previous results visible
      // while a new query is pending instead of collapsing them against the new input text.
      defaultFilter={props.defaultFilter ?? (isAsync() ? () => true : "contains")}
      // Keep the popup open with "No results" rather than closing it under the typist.
      allowsEmptyCollection={props.allowsEmptyCollection ?? true}
      validationState={props.invalid || field?.invalid() ? "invalid" : undefined}
      disabled={field?.disabled()}
      required={field?.required()}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      itemComponent={ItemComponent as any}
      {...(rest as any)}
      options={resolvedOptions()}
      virtualized={virtualized()}
      onInputChange={handleInputChange}
      open={state.open()}
      onOpenChange={state.setOpen}
      forceMount={state.forceMount()}
    />
    </VirtualListboxContext>
    );
  };

  return (
    <ControlSizeContext value={props.size ?? outer}>
      <Show
        when={isAsync()}
        fallback={
          // Gate on `props.options` so a caller-owned async memo suspends cleanly to the caller's
          // `<Loading>` instead of throwing in Kobalte's untracked setup read.
          <Show when={props.options !== undefined}>
            <ComboboxAsyncContext value={null}>
              {renderRoot(() => latest(() => props.options ?? []))}
            </ComboboxAsyncContext>
          </Show>
        }
      >
        <ComboboxAsyncContext value={asyncState}>
          {/* Give Kobalte `latest()` so a sync child never holds the frame where `isPending` flips. */}
          {renderRoot(() => latest(() => kobalteOptions()))}
        </ComboboxAsyncContext>
      </Show>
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
  const labels = useLabels("combobox");
  const size = useControlSize(() => props.size);
  const field = useFieldControl();
  const asyncCtx = useContext(ComboboxAsyncContext);
  const c = () => wellSizes[size()];
  const iconSize = () => (size() === "xs" ? 14 : 16);
  const rest = omit(props, "class", "size", "showSearchIcon", "showClear", "showTrigger", "clearLabel", "triggerLabel");

  const spinner = () => <LoaderIcon size={iconSize()} data-slot="combobox-spinner" aria-hidden="true" class="shrink-0 animate-spin text-muted-foreground" />;
  const magnifier = () => <SearchIcon size={iconSize()} class="shrink-0 text-muted-foreground" />;

  return (
    <KCombobox.Control<unknown> data-slot="combobox-input-group" data-size={size()} class={cn(comboboxWellClass, c().well, props.class)}>
      {(state) => (
        <>
          <Show when={props.showSearchIcon !== false}>
            <Show when={asyncCtx} fallback={magnifier()}>
              {(ctx) => (
                <Errored fallback={magnifier()}>
                  <Loading fallback={spinner()}>
                    <Show when={ctx().pending()} fallback={magnifier()}>
                      {spinner()}
                    </Show>
                  </Loading>
                </Errored>
              )}
            </Show>
          </Show>
          <KCombobox.Input
            data-slot="combobox-input"
            id={field.id}
            aria-describedby={field["aria-describedby"]}
            class={cn("h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground/72", c().text)}
            {...(rest as any)}
          />
          <Show when={props.showSearchIcon === false && asyncCtx}>
            <Errored fallback={null}>
              <Loading fallback={spinner()}>
                <Show when={asyncCtx!.pending()}>{spinner()}</Show>
              </Loading>
            </Errored>
          </Show>
          <Show when={props.showClear !== false && state.selectedOptions().length > 0}>
            <button
              type="button"
              data-slot="combobox-clear"
              aria-label={props.clearLabel ?? labels().clear}
              class={cn(wellButtonClass, "animate-pop", c().button)}
              onClick={() => state.clear()}
            >
              <XIcon size={c().icon} />
            </button>
          </Show>
          <Show when={props.showTrigger !== false}>
            <KCombobox.Trigger data-slot="combobox-trigger" aria-label={props.triggerLabel ?? labels().showOptions} class={cn(wellButtonClass, c().button)}>
              <KCombobox.Icon class="flex">
                <ChevronsUpDownIcon size={iconSize()} />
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
  /** Shown while the initial async options are loading. Default "Loading…". */
  loadingText?: JSX.Element;
  /** Shown when `loadOptions` rejects. Pass a function to format the error. Default "Couldn't load options.". */
  errorText?: JSX.Element | ((error: unknown) => JSX.Element);
  /** Label on the retry button in the error state. Default "Retry". */
  retryText?: JSX.Element;
};

const listboxClass =
  "peer scroll-fade-y max-h-[min(20rem,var(--kb-popper-content-available-height))] overflow-y-auto overscroll-contain p-1 outline-none [scrollbar-width:none] empty:p-0 [&::-webkit-scrollbar]:hidden";

function ComboboxListbox() {
  const size = useControlSize<ControlSize>(() => undefined);
  const virtual = useVirtualListbox(() => listboxRowEstimate(size()));
  return (
    <KCombobox.Listbox ref={virtual.ref} scrollToItem={virtual.scrollToItem} class={listboxClass}>
      {virtual.children}
    </KCombobox.Listbox>
  );
}

function AsyncComboboxBody(props: {
  ctx: ComboboxAsyncState;
  emptyText?: JSX.Element;
  loadingText?: JSX.Element;
}) {
  const labels = useLabels("combobox");
  return (
    <Show when={props.ctx.options()}>
      <div
        data-slot="combobox-list"
        data-pending={props.ctx.pending() ? "" : undefined}
        aria-busy={props.ctx.pending() ? "true" : undefined}
        class="relative transition-opacity duration-calm data-pending:opacity-55"
      >
        <Show when={props.ctx.pending()}>
          <span role="status" class="sr-only">
            {props.loadingText ?? labels().loading}
          </span>
        </Show>
        <ComboboxListbox />
        <p data-slot="combobox-empty" class="hidden px-3 py-6 text-center text-ui text-muted-foreground peer-empty:block">
          {props.emptyText ?? labels().empty}
        </p>
      </div>
    </Show>
  );
}

export function ComboboxContent(props: ComboboxContentProps) {
  const labels = useLabels("combobox");
  const size = useControlSize<ControlSize>(() => undefined);
  const asyncCtx = useContext(ComboboxAsyncContext);
  const rest = omit(props, "class", "emptyText", "loadingText", "errorText", "retryText");
  return (
    <KCombobox.Portal>
      <KCombobox.Content
        data-slot="combobox-content"
        class={cn(listboxContentClass(size()), "origin-(--kb-combobox-content-transform-origin)", props.class)}
        {...rest}
      >
        <PopupGlide highlight class="bg-accent" />
        <Show
          when={asyncCtx}
          fallback={
            <>
              <ComboboxListbox />
              <p data-slot="combobox-empty" class="hidden px-3 py-6 text-center text-ui text-muted-foreground peer-empty:block">
                {props.emptyText ?? labels().empty}
              </p>
            </>
          }
        >
          {(ctx) => (
            <Errored
              fallback={(err) => (
                <div
                  role="alert"
                  data-slot="combobox-error"
                  class="flex flex-col items-center gap-2 px-3 py-5 text-center text-ui text-muted-foreground"
                >
                  <span>
                    {typeof props.errorText === "function" ? props.errorText(err()) : (props.errorText ?? labels().error)}
                  </span>
                  <button
                    type="button"
                    data-slot="combobox-retry"
                    class="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-control-md bg-secondary px-2.5 text-ui-sm font-medium text-secondary-foreground outline-none transition-[box-shadow,background-color] duration-instant hover:bg-foreground/6 focus-key:focus-border"
                    onClick={() => ctx().retry()}
                  >
                    <RefreshIcon size={14} />
                    {props.retryText ?? labels().retry}
                  </button>
                </div>
              )}
            >
              <Loading
                fallback={
                  <div
                    role="status"
                    data-slot="combobox-loading"
                    class="flex items-center justify-center gap-2 px-3 py-6 text-ui text-muted-foreground"
                  >
                    <LoaderIcon size={14} class="animate-spin" />
                    <span>{props.loadingText ?? labels().loading}</span>
                  </div>
                }
              >
                <AsyncComboboxBody ctx={ctx()} emptyText={props.emptyText} loadingText={props.loadingText} />
              </Loading>
            </Errored>
          )}
        </Show>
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
