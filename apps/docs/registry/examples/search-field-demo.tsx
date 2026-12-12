import { createSignal } from "solid-js";
import { SearchField } from "@ashlar-ui/ui/components/search-field";

export default function SearchFieldDemo() {
  const [q, setQ] = createSignal("");
  const [sent, setSent] = createSignal("");
  return (
    <div class="flex w-72 max-w-full flex-col gap-2">
      <SearchField aria-label="Search issues" placeholder="Search issues…" shortcut="/" value={q()} onChange={setQ} onSubmit={setSent} />
      <p class="px-1 text-ui-sm text-muted-foreground">{sent() ? `Searched for “${sent()}”` : "Type, then press Enter. Escape clears."}</p>
    </div>
  );
}
