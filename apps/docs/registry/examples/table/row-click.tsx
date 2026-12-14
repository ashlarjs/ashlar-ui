
import { createSignal, Show } from "solid-js";
import { Table, type TableColumn } from "@ashlar-ui/ui/components/table"

type Member = { id: string; name: string; role: string; lastActive: string; suspended?: boolean }

const members: Member[] = [
  { id: "m1", name: "Mina Park", role: "Owner", lastActive: "Just now" },
  { id: "m2", name: "Leo Chen", role: "Admin", lastActive: "2h ago" },
  { id: "m3", name: "Ava Ruiz", role: "Editor", lastActive: "Yesterday" },
  { id: "m4", name: "Sam Okafor", role: "Viewer", lastActive: "3 weeks ago", suspended: true },
  { id: "m5", name: "Noor Haddad", role: "Editor", lastActive: "Oct 2" },
  { id: "m6", name: "Kai Tanaka", role: "Viewer", lastActive: "Sep 28" },
]

const columns: TableColumn<Member>[] = [
  {
    key: "name",
    header: "Name",
    width: 180,
    grow: true,
    sortable: true,
    cell: (r) => (r.suspended ? `${r.name} · suspended` : r.name),
  },
  { key: "role", header: "Role", width: 110, sortable: true },
  { key: "lastActive", header: "Last active", width: 130, align: "right" },
]

export default function TableRowClick() {
  const [open, setOpen] = createSignal<Member | null>(null)
  return (
    <div class="flex w-[min(36rem,calc(100vw-4rem))] flex-col gap-3">
      <Table
        aria-label="Members"
        data={members}
        columns={columns}
        getRowId={(r) => r.id}
        rowHeight={36}
        headerHeight={36}
        height={260}
        defaultSort={{ key: "name", direction: "asc" }}
        onRowClick={({ row }) => setOpen(row)}
        rowLabel={({ row }) => row.name}
        rowClass={({ row }) => (row.suspended ? "text-muted-foreground" : undefined)}
      />
      <p class="px-1 text-ui-xs text-muted-foreground">
        <Show when={open()} fallback="Click a row, or focus it and press Enter, to open the member.">
          {(member) => (
            <>
              Opened <span class="font-medium text-foreground">{member().name}</span>
              {member().suspended ? " (suspended)" : ""}
            </>
          )}
        </Show>
      </p>
    </div>
  );
}
