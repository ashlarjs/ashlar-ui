import { createSignal } from "solid-js";

import { EditableTable, type EditableColumn, type EditableRow, type EditableValue } from "@ashlar-ui/ui/components/table-editable"

const columns: EditableColumn[] = [
  { key: "guest", header: "Guest", width: 180, grow: true, placeholder: "Name" },
  { key: "dietary", header: "Dietary", width: 140, placeholder: "None" },
  { key: "plusOnes", header: "Plus-ones", width: 110, type: "number", placeholder: "0" },
]

const rows: EditableRow[] = [
  { id: "g1", guest: "Mina Park", dietary: "Vegetarian", plusOnes: 1 },
  { id: "g2", guest: "Leo Chen", dietary: "", plusOnes: 0 },
  { id: "g3", guest: "Ava Ruiz", dietary: "No nuts", plusOnes: 2 },
]

export default function TableEditableCellEdit() {
  const [last, setLast] = createSignal<string | null>(null)
  const onCellEdit = (rowId: string, key: string, value: EditableValue) =>
    setLast(`${rowId} · ${key} → ${value === null || value === undefined || value === "" ? "empty" : value}`)
  return (
    <div class="flex w-[min(42rem,calc(100vw-4rem))] flex-col gap-2">
      <EditableTable aria-label="Guest list" defaultRows={rows} defaultColumns={columns} onCellEdit={onCellEdit} height={260} />
      <p class="px-1 font-mono text-ui-xs text-muted-foreground">{last() ?? "Edit a cell — Enter or Tab commits, Esc cancels."}</p>
    </div>
  );
}
