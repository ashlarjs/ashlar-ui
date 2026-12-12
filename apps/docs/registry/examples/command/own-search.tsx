import { For, createMemo, createSignal } from "solid-js";
import { FileIcon } from "@ashlar-ui/ui/icons";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@ashlar-ui/ui/components/command";

const DOCS = ["Quarterly report", "Hiring plan", "Brand guidelines", "Q4 roadmap", "Onboarding checklist", "Incident review", "Pricing notes", "Board deck"];

export default function CommandOwnSearch() {
  const [search, setSearch] = createSignal("");
  const results = createMemo(() => {
    const q = search().trim().toLowerCase();
    // Stand-in for a request: match whole words from the start.
    return q ? DOCS.filter((d) => d.toLowerCase().split(" ").some((w) => w.startsWith(q))) : DOCS.slice(0, 4);
  });
  return (
    <div class="w-full max-w-sm rounded-xl shadow-surface">
      <Command shouldFilter={false} search={search()} onSearchChange={setSearch}>
        <CommandInput placeholder="Search documents…" aria-label="Search documents" />
        <CommandList>
          <CommandEmpty>No documents match.</CommandEmpty>
          <CommandGroup heading={search() ? `${results().length} results` : "Recent"}>
            <For each={results()}>
              {(d) => (
                <CommandItem value={d}>
                  <FileIcon />
                  {d}
                </CommandItem>
              )}
            </For>
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  );
}
