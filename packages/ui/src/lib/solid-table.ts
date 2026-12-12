import { createMemo, createSignal, onCleanup, untrack } from "solid-js";
import { constructTable, type RowData, type Table, type TableFeatures, type TableOptions } from "@tanstack/table-core";
import { storeReactivityBindings } from "@tanstack/table-core/store-reactivity-bindings";

export { storeReactivityBindings };

/**
 * A `@tanstack/table-core` table driven from Solid. The table owns its state (sorting, filters,
 * pagination…); `options` is read in a memo, so new `data` or `columns` reach the table when the
 * signals they come from change. Read row models inside `track()`-ing scopes:
 *
 *   const features = tableFeatures({ coreReactivityFeature: storeReactivityBindings(), rowSortingFeature, … });
 *   const t = createSolidTable(() => ({ features, data: props.data, columns, getRowId: (r) => r.id }));
 *   const rows = createMemo(() => (t.track(), t.table.getRowModel().rows));
 *
 * Register `coreReactivityFeature: storeReactivityBindings()` in `features`.
 */
export function createSolidTable<TFeatures extends TableFeatures, TData extends RowData>(options: () => TableOptions<TFeatures, TData>) {
  const table: Table<TFeatures, TData> = constructTable(untrack(options));

  // The table's store changes on every state write; a counter carries that into Solid.
  const [version, setVersion] = createSignal(0);
  const subscription = table.store.subscribe(() => setVersion((v) => v + 1));
  onCleanup(() => subscription.unsubscribe());

  // Hand new options (data, columns) to the table whenever the signals behind them change.
  let first = true;
  const synced = createMemo(() => {
    const next = options();
    if (first) first = false;
    else untrack(() => table.setOptions((prev) => ({ ...prev, ...next })));
    return {};
  });

  /** Read inside a memo or JSX to re-run when the table's options or state change. */
  const track = () => {
    synced();
    version();
  };

  return {
    table,
    track,
    /** The table's state snapshot, tracked. */
    state: () => {
      track();
      return table.store.state;
    },
  };
}
