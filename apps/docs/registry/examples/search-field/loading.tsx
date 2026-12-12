import { createSignal } from "solid-js";
import { SearchField } from "@ashlar-ui/ui/components/search-field";

export default function SearchFieldLoading() {
  const [q, setQ] = createSignal("");
  const [loading, setLoading] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const change = (v: string) => {
    setQ(v);
    clearTimeout(timer);
    setLoading(!!v);
    if (v) timer = setTimeout(() => setLoading(false), 900);
  };
  return (
    <div class="flex w-72 max-w-full flex-col gap-2">
      <SearchField aria-label="Search the archive" placeholder="Search the archive…" value={q()} onChange={change} loading={loading()} />
      <p class="px-1 text-ui-sm text-muted-foreground">{loading() ? "Searching…" : q() ? `3 results for “${q()}”` : "Results load from the server."}</p>
    </div>
  );
}
