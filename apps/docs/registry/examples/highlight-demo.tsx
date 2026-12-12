import { For, createSignal } from "solid-js";
import { Highlight, HighlightItem } from "@ashlar-ui/ui/components/highlight";
import { BellIcon, CalendarIcon, FolderIcon, HomeIcon, SettingsIcon, UsersIcon } from "@ashlar-ui/ui/icons";

const pages = [
  { id: "home", title: "Overview", icon: HomeIcon },
  { id: "projects", title: "Projects", icon: FolderIcon, count: 12 },
  { id: "calendar", title: "Calendar", icon: CalendarIcon },
  { id: "team", title: "Team", icon: UsersIcon, count: 8 },
  { id: "inbox", title: "Notifications", icon: BellIcon, count: 3 },
  { id: "settings", title: "Settings", icon: SettingsIcon },
];

export default function HighlightDemo() {
  const [page, setPage] = createSignal("projects");
  return (
    <nav aria-label="Workspace" class="w-60 rounded-2xl bg-card p-1.5 shadow-raised">
      <Highlight value={page()} class="flex flex-col gap-0.5">
        <For each={pages}>
          {(p) => (
            <HighlightItem
              as="button"
              type="button"
              value={p.id}
              aria-current={page() === p.id ? "page" : undefined}
              onClick={() => setPage(p.id)}
              class="flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-start text-ui text-muted-foreground outline-none data-highlighted:text-foreground aria-[current=page]:font-medium aria-[current=page]:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <p.icon class="size-4 shrink-0" />
              <span class="flex-1 truncate">{p.title}</span>
              {p.count !== undefined && <span class="text-ui-xs tabular-nums text-muted-foreground">{p.count}</span>}
            </HighlightItem>
          )}
        </For>
      </Highlight>
    </nav>
  );
}
