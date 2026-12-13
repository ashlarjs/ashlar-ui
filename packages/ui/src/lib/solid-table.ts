import { createMemo, createSignal, onCleanup, untrack } from "solid-js";
import { constructTable, type RowData, type Table, type TableFeatures, type TableOptions } from "@tanstack/table-core";
import { storeReactivityBindings } from "@tanstack/table-core/store-reactivity-bindings";

export { storeReactivityBindings };

/**
 * A `@tanstack/table-core` table driven from Solid. The table owns its state (sorting, filters,
 * pagination…); `options` and `data` are read in a memo, so new rows or columns reach the table
 * when the signals they come from change. Read row models inside `track()`-ing scopes:
 *
 *   const features = tableFeatures({ coreReactivityFeature: storeReactivityBindings(), rowSortingFeature, … });
 *   const t = createSolidTable(() => ({ features, columns, getRowId: (r) => r.id }), () => props.data);
 *   const rows = createMemo(() => (t.track(), t.table.getRowModel().rows));
 *
 * `data` is never read while the table is built, only in that memo: rows from a pending async
 * value suspend whatever reads the table to the nearest `<Loading>`.
 *
 * Register `coreReactivityFeature: storeReactivityBindings()` in `features`.
 */
export function createSolidTable<TFeatures extends TableFeatures, TData extends RowData>(
  options: () => Omit<TableOptions<TFeatures, TData>, "data">,
  data: () => readonly TData[],
) {
  const table: Table<TFeatures, TData> = constructTable({ ...untrack(options), data: [] } as unknown as TableOptions<TFeatures, TData>);

  // The table's store changes on every state write; a counter carries that into Solid.
  const [version, setVersion] = createSignal(0);
  const subscription = table.store.subscribe(() => setVersion((v) => v + 1));
  onCleanup(() => subscription.unsubscribe());

  // Hand the rows and new options (columns…) to the table whenever the signals behind them change.
  const synced = createMemo(() => {
    const next = { ...options(), data: data() as TData[] };
    untrack(() => table.setOptions((prev) => ({ ...prev, ...next })));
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
