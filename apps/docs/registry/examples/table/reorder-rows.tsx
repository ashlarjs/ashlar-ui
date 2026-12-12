import { createSignal } from "solid-js";
import { Table, type TableColumn } from "@ashlar-ui/ui/components/table";

type Step = { id: string; name: string; owner: string; eta: string };

const columns: TableColumn<Step>[] = [
  { key: "name", header: "Step", width: 220, grow: true, cell: (r) => <span class="font-medium">{r.name}</span> },
  { key: "owner", header: "Owner", width: 140 },
  { key: "eta", header: "Due", width: 110, sortable: true },
];

export default function TableReorderRows() {
  const [steps, setSteps] = createSignal<Step[]>([
    { id: "s1", name: "Collect requirements", owner: "Priya", eta: "Mon" },
    { id: "s2", name: "Draft the schema", owner: "Sam", eta: "Tue" },
    { id: "s3", name: "Review with security", owner: "Lena", eta: "Wed" },
    { id: "s4", name: "Write the migration", owner: "Sam", eta: "Thu" },
    { id: "s5", name: "Backfill in staging", owner: "Diego", eta: "Fri" },
    { id: "s6", name: "Roll out", owner: "Priya", eta: "Mon" },
  ]);
  return (
    <Table
      aria-label="Rollout steps"
      data={steps()}
      columns={columns}
      getRowId={(r) => r.id}
      rowReorderable
      onRowReorder={({ from, to }) =>
        setSteps((list) => {
          const next = list.slice();
          const [moved] = next.splice(from, 1);
          next.splice(to, 0, moved);
          return next;
        })
      }
      height={312}
      class="max-w-xl"
    />
  );
}
