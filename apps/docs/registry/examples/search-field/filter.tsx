import { For, Show, createMemo, createSignal } from "solid-js";
import { Avatar } from "@ashlar-ui/ui/components/avatar";
import { SearchField } from "@ashlar-ui/ui/components/search-field";

const PEOPLE = ["Mara Lindqvist", "Theo Okafor", "Ines Duarte", "Kenji Mori", "Ada Novak", "Ravi Shah", "Lena Fischer", "Omar Haddad"];

export default function SearchFieldFilter() {
  const [q, setQ] = createSignal("");
  const shown = createMemo(() => PEOPLE.filter((p) => p.toLowerCase().includes(q().trim().toLowerCase())));
  return (
    <div class="flex w-72 flex-col gap-2 rounded-xl bg-card p-2 shadow-raised">
      <SearchField size="sm" aria-label="Filter people" placeholder="Filter people" value={q()} onChange={setQ} />
      <p class="px-1.5 text-ui-xs text-muted-foreground" aria-live="polite">{shown().length} of {PEOPLE.length}</p>
      <ul class="flex max-h-56 flex-col overflow-y-auto">
        <For each={shown()}>
          {(p) => (
            <li class="flex items-center gap-2 rounded-md px-1.5 py-1.5 text-ui hover:bg-secondary">
              <Avatar name={p} size="xs" />
              {p}
            </li>
          )}
        </For>
        <Show when={!shown().length}>
          <li class="px-1.5 py-6 text-center text-ui-sm text-muted-foreground">Nobody matches “{q()}”.</li>
        </Show>
      </ul>
    </div>
  );
}
