import { createMemo, createSignal, For, Show } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { Dialog } from "@ashlar-ui/ui/components/dialog";
import { cn } from "@ashlar-ui/ui/lib/utils";
import { ChevronRightIcon, MenuIcon, SearchIcon, XIcon } from "@ashlar-ui/ui/icons";
import { ThemeSwitch } from "./theme-controls";
import { AshlarMark } from "@/components/site/logo";
import { ui, type Locale } from "@/lib/i18n";

export type NavGroup = { title: string; links: { href: string; title: string; isNew?: boolean; isPro?: boolean }[] };

/**
 * The sidebar as a sheet on small screens: a filter at the top, sections that fold (the one
 * holding the current page starts open), and the current page marked with a bar and scrolled into
 * view.
 */
export default function MobileNav(props: { groups: NavGroup[]; pathname: string; locale?: Locale }) {
  const t = ui(props.locale ?? "en");
  const [open, setOpen] = createSignal(false);
  const [query, setQuery] = createSignal("");
  const [folded, setFolded] = createSignal<Set<string>>(
    new Set(props.groups.filter((g, i) => i > 0 && !g.links.some((l) => l.href === props.pathname)).map((g) => g.title)),
  );

  const shown = createMemo(() => {
    const q = query().trim().toLowerCase();
    if (!q) return props.groups;
    return props.groups
      .map((g) => ({ ...g, links: g.links.filter((l) => l.title.toLowerCase().includes(q)) }))
      .filter((g) => g.links.length);
  });
  const isOpen = (title: string) => !!query().trim() || !folded().has(title);
  const toggle = (title: string) => {
    const next = new Set(folded());
    if (next.has(title)) next.delete(title);
    else next.add(title);
    setFolded(next);
  };

  const onOpenChange = (v: boolean) => {
    setOpen(v);
    if (!v) setQuery("");
    else
      requestAnimationFrame(() =>
        document.querySelector("[data-mobile-nav] [aria-current=page]")?.scrollIntoView({ block: "center" }),
      );
  };

  return (
    <>
      <Button variant="ghost" size="icon-sm" aria-label={t.openNav} class="lg:hidden" onClick={() => onOpenChange(true)}>
        <MenuIcon />
      </Button>
      {/* Portaled to <body>: inside the blurred header, `fixed` would size itself to the header. */}
      <Dialog open={open()} onOpenChange={onOpenChange}>
        <Dialog.Portal>
          <Dialog.Overlay class="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] data-expanded:animate-in data-expanded:fade-in-0 data-closed:animate-out data-closed:fade-out-0 motion-reduce:animate-none lg:hidden" />
          <Dialog.Content
            as="nav"
            aria-label={t.docs}
            data-mobile-nav
            class="fixed inset-y-2 start-2 z-50 flex w-76 max-w-[calc(100vw-1rem)] flex-col overflow-hidden rounded-2xl border border-border/60 bg-popover shadow-2xl outline-none data-expanded:animate-in data-expanded:slide-in-from-left-6 data-expanded:fade-in-0 data-expanded:duration-300 data-expanded:ease-(--ease-ash) data-closed:animate-out data-closed:slide-out-to-left-6 data-closed:fade-out-0 data-closed:duration-150 motion-reduce:animate-none lg:hidden"
          >
            <div class="flex flex-col gap-3 border-b border-border/60 p-3">
              <div class="flex items-center gap-2 ps-1">
                <AshlarMark size={22} />
                <Dialog.Title class="text-ui-lg font-semibold tracking-tight">AshlarUI</Dialog.Title>
                <Dialog.CloseButton as={Button} variant="ghost" size="icon-sm" aria-label={t.closeNav} class="ms-auto">
                  <XIcon />
                </Dialog.CloseButton>
              </div>
              <div class="flex items-center justify-between px-1 sm:hidden"><ThemeSwitch locale={props.locale} /></div>
              <label class="flex h-8 items-center gap-2 rounded-lg bg-secondary px-2.5 text-muted-foreground focus-within:ring-2 focus-within:ring-ring">
                <SearchIcon class="size-3.5 shrink-0" />
                <input
                  type="search"
                  value={query()}
                  onInput={(e) => setQuery(e.currentTarget.value)}
                  placeholder={t.filterNav}
                  aria-label={t.filterNav}
                  class="h-full min-w-0 flex-1 bg-transparent text-ui text-foreground outline-none placeholder:text-muted-foreground"
                />
              </label>
            </div>

            <div class="flex-1 overflow-y-auto overscroll-contain p-2">
              <For each={shown()}>
                {(g, i) => (
                  <section
                    class="mb-1 animate-in fade-in-0 slide-in-from-left-2 fill-mode-both duration-300 motion-reduce:animate-none"
                    style={{ "animation-delay": `${Math.min(i(), 8) * 30}ms` }}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen(g.title) ? "true" : "false"}
                      onClick={() => void toggle(g.title)}
                      class="sticky top-0 z-10 flex h-8 w-full items-center gap-1.5 rounded-md bg-popover px-2 text-ui-xs font-medium tracking-wide text-muted-foreground uppercase hover:text-foreground"
                    >
                      <ChevronRightIcon
                        class={cn("size-3 transition-transform duration-200 ease-(--ease-ash)", isOpen(g.title) && "rotate-90")}
                      />
                      {g.title}
                      <span class="ms-auto font-mono text-[10px] tabular-nums opacity-60">{g.links.length}</span>
                    </button>
                    <div
                      class={cn(
                        "grid transition-[grid-template-rows] duration-200 ease-(--ease-ash) motion-reduce:transition-none",
                        isOpen(g.title) ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                      )}
                    >
                      <div class="overflow-hidden">
                        <div class="ms-3.5 flex flex-col border-s border-border/70 py-0.5 ps-1.5">
                          <For each={g.links}>
                            {(l) => {
                              const current = () => props.pathname === l.href;
                              return (
                                <a
                                  href={l.href}
                                  onClick={() => onOpenChange(false)}
                                  tabindex={isOpen(g.title) ? undefined : -1}
                                  aria-current={current() ? "page" : undefined}
                                  class={cn(
                                    "relative flex h-8 items-center gap-2 rounded-md px-2 text-ui transition-colors",
                                    current()
                                      ? "bg-fill-active font-medium text-foreground before:absolute before:-start-[7px] before:inset-y-1.5 before:w-0.5 before:rounded-full before:bg-foreground"
                                      : "text-muted-foreground hover:bg-fill-hover hover:text-foreground",
                                  )}
                                >
                                  {l.title}
                                  <Show when={l.isNew}>
                                    <span class="ms-auto rounded-full bg-secondary px-1.5 text-[10px] leading-4 font-medium text-muted-foreground">
                                      {t.newBadge}
                                    </span>
                                  </Show>
                                  <Show when={l.isPro}>
                                    <span class="ms-auto rounded-full px-1.5 text-[10px] leading-4 font-medium text-foreground shadow-[inset_0_0_0_1px_var(--border-strong)]">
                                      {t.proBadge}
                                    </span>
                                  </Show>
                                </a>
                              );
                            }}
                          </For>
                        </div>
                      </div>
                    </div>
                  </section>
                )}
              </For>
              <Show when={!shown().length}>
                <p class="px-3 py-8 text-center text-ui text-muted-foreground">{t.searchEmpty}</p>
              </Show>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog>
    </>
  );
}
