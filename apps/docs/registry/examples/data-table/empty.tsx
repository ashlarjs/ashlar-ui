import { PlusIcon, UsersIcon } from "@ashlar-ui/ui/icons"
import { Button } from "@ashlar-ui/ui/components/button"
import { DataTable } from "@ashlar-ui/ui/components/data-table"

type Member = { id: string; name: string; role: string }

export default function DataTableEmpty() {
  return (
    <div class="w-[min(40rem,calc(100vw-4rem))]">
      <DataTable<Member>
        aria-label="Members"
        data={[]}
        columns={[
          { key: "name", header: "Name", grow: true },
          { key: "role", header: "Role", width: 140 },
        ]}
        getRowId={(r) => r.id}
        noun="members"
        emptyState={
          <div class="flex flex-col items-center gap-1 text-center">
            <span class="mb-2 inline-flex size-9 items-center justify-center rounded-full bg-fill-hover text-muted-foreground">
              <UsersIcon class="size-4" />
            </span>
            <p class="text-ui font-medium text-foreground">No members yet</p>
            <p class="text-ui-sm text-muted-foreground">Invite your team to start sharing sessions.</p>
            <Button class="mt-3" size="sm">
              <PlusIcon data-icon="inline-start" />
              Invite
            </Button>
          </div>
        }
      />
    </div>
  );
}
