import { createSignal, untrack } from "solid-js";
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem } from "@ashlar-ui/ui/components/combobox";
import { Field, FieldLabel } from "@ashlar-ui/ui/components/field";
import { Switch } from "@ashlar-ui/ui/components/switch";

type Package = { id: string; name: string; scope: string };

const PACKAGES: Package[] = [
  { id: "solid", name: "solid-js", scope: "Core reactivity" },
  { id: "web", name: "@solidjs/web", scope: "DOM renderer" },
  { id: "signals", name: "@solidjs/signals", scope: "Async graph" },
  { id: "router", name: "@solidjs/router", scope: "Routing" },
  { id: "kobalte", name: "@kobalte/core", scope: "Accessible primitives" },
  { id: "ashlar-ui", name: "@ashlar-ui/ui", scope: "Component library" },
  { id: "ashlar-core", name: "@ashlar-ui/core", scope: "Shared primitives" },
  { id: "ashlar-tokens", name: "@ashlar-ui/tokens", scope: "Design tokens" },
];

function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(new DOMException("Aborted", "AbortError"));
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });
}

export default function ComboboxAsyncSearch() {
  const [selected, setSelected] = createSignal<Package | null>(null);
  const [failNext, setFailNext] = createSignal(false);

  const loadOptions = async (query: string, signal: AbortSignal): Promise<Package[]> => {
    // Debounce + simulated network latency; superseded keystrokes abort this timer cleanly.
    await sleep(query ? 350 : 200, signal);
    if (untrack(failNext)) {
      setFailNext(false);
      throw new Error("Search service unavailable");
    }
    const q = query.trim().toLowerCase();
    if (!q) return PACKAGES.slice(0, 5);
    return PACKAGES.filter((p) => p.name.toLowerCase().includes(q) || p.scope.toLowerCase().includes(q));
  };

  return (
    <div class="flex w-72 max-w-full flex-col gap-3">
      <Field>
        <FieldLabel>Package</FieldLabel>
        <Combobox<Package>
          loadOptions={loadOptions}
          optionValue="id"
          optionTextValue="name"
          optionLabel="name"
          value={selected()}
          onChange={setSelected}
          placeholder="Search packages…"
          itemComponent={(p) => (
            <ComboboxItem item={p.item}>
              <span class="truncate">{p.item.rawValue.name}</span>
              <span class="ms-auto me-5 text-ui-xs text-muted-foreground">{p.item.rawValue.scope}</span>
            </ComboboxItem>
          )}
        >
          <ComboboxInput />
          <ComboboxContent
            emptyText="No matching package"
            loadingText="Searching packages…"
            errorText={(err) => (err instanceof Error ? err.message : "Couldn't load packages.")}
          />
        </Combobox>
      </Field>
      <div class="flex items-center justify-between gap-3 text-ui-sm text-muted-foreground">
        <span class="truncate">{selected() ? `Selected ${selected()!.name}` : "Type to search remotely"}</span>
        <label class="flex shrink-0 items-center gap-2">
          <Switch size="sm" checked={failNext()} onChange={setFailNext} aria-label="Fail the next search" />
          Fail next
        </label>
      </div>
    </div>
  );
}
