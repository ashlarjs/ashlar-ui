import { navigate } from "astro:transitions/client";
import { createMemo, createSignal, For, onSettled, Show } from "solid-js";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@ashlar-ui/ui/components/command";
import { Kbd } from "@ashlar-ui/ui/components/kbd";
import { SearchButton } from "@ashlar-ui/ui/components/search-button";
import { BookIcon, BoxIcon } from "@ashlar-ui/ui/icons";
import { ui, type Locale } from "@/lib/i18n";
export type SearchEntry = {
  group: string;
  title: string;
  href: string;
  description?: string;
  /** "page" | "component" | "heading" (a section of a page). */
  kind: "page" | "component" | "heading";
  /** For headings: the page they belong to. */
  parent?: string;
  keywords?: string;
};

function score(e: SearchEntry, q: string): number {
  const t = e.title.toLowerCase();
  if (t === q) return 100;
  if (t.startsWith(q)) return 80;
  if (t.includes(q)) return 60;
  if (`${e.keywords ?? ""} ${e.description ?? ""} ${e.parent ?? ""}`.toLowerCase().includes(q)) return 30;
  // Fuzzy: every character in order.
  let i = 0;
  for (const c of t) if (c === q[i]) i++;
  return i === q.length ? 10 : 0;
}

/** Header search button and the ⌘K dialog over pages, components and page sections. */
export default function Search(props: { entries: SearchEntry[]; locale?: Locale }) {
  const t = ui(props.locale ?? "en");
  const [open, setOpen] = createSignal(false);
  const [query, setQuery] = createSignal("");

  // Our own ranking (titles first, then keywords and descriptions), so Command doesn't filter.
  const results = createMemo(() => {
    const q = query().trim().toLowerCase();
    if (!q) return props.entries.filter((e) => e.kind !== "heading");
    return props.entries
      .map((e) => ({ e, s: score(e, q) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 30)
      .map((r) => r.e);
  });
  const groups = createMemo(() => {
    const map = new Map<string, SearchEntry[]>();
    for (const entry of results()) {
      const g = query().trim() && entry.kind === "heading" ? t.searchSections : entry.group;
      map.set(g, [...(map.get(g) ?? []), entry]);
    }
    return [...map.entries()];
  });

  const show = (next: boolean) => {
    if (next) setQuery("");
    setOpen(next);
  };

  onSettled(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show(!open());
      } else if (e.key === "/" && !open() && !(e.target as HTMLElement).closest("input, textarea, [contenteditable]")) {
        e.preventDefault();
        show(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  return (
    <>
      <SearchButton label={t.searchDocs} onClick={() => show(true)} class="max-sm:size-8 sm:h-8 sm:w-44 md:max-lg:w-24 lg:max-xl:size-8 lg:max-xl:[&>span]:hidden lg:max-xl:p-0 lg:max-xl:justify-center sm:rounded-full xl:w-64" />
      <CommandDialog
        open={open()}
        onOpenChange={show}
        title={t.searchDocs}
        class="max-w-xl"
        commandProps={{
          get search() {
            return query();
          },
          onSearchChange: setQuery,
          shouldFilter: false,
          loop: true,
        }}
      >
        <CommandInput placeholder={t.searchPlaceholder} class="text-ui-lg" />
        <CommandList class="max-h-[min(60vh,28rem)]">
          <CommandEmpty>{t.searchEmpty}: “{query()}”</CommandEmpty>
          <For each={groups()}>
            {([group, items]) => (
              <CommandGroup heading={group}>
                <For each={items}>
                  {(entry) => (
                    <CommandItem value={entry.href} onSelect={() => {
                      show(false);
                      void navigate(entry.href);
                    }}>
                      {entry.kind === "component" ? (
                        <BoxIcon />
                      ) : entry.kind === "heading" ? (
                        <span aria-hidden="true" class="w-4 shrink-0 text-center text-muted-foreground">
                          #
                        </span>
                      ) : (
                        <BookIcon />
                      )}
                      <span class="truncate">{entry.title}</span>
                      <Show when={entry.parent}>
                        <span class="truncate text-ui-sm text-muted-foreground">{entry.parent}</span>
                      </Show>
                    </CommandItem>
                  )}
                </For>
              </CommandGroup>
            )}
          </For>
        </CommandList>
        <div aria-hidden="true" class="flex h-9 items-center gap-4 border-t border-border px-3 text-ui-xs text-muted-foreground">
          <span class="flex items-center gap-1.5">
            <Kbd keys="up" />
            <Kbd keys="down" />
            {t.searchNavigate}
          </span>
          <span class="flex items-center gap-1.5">
            <Kbd keys="enter" />
            {t.searchOpen}
          </span>
          <span class="flex items-center gap-1.5">
            <Kbd keys="esc" />
            {t.searchClose}
          </span>
        </div>
      </CommandDialog>
    </>
  );
}
