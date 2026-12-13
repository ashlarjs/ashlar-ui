import { SearchField } from "@ashlar-ui/ui/components/search-field";
import { createMemo, createSignal, For, onSettled, Show } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { Drawer, DrawerTrigger, DrawerTitle, DrawerClose, DrawerContent, DrawerBody } from "@ashlar-ui/ui/components/drawer";
import { cn } from "@ashlar-ui/ui/lib/utils";
import { ChevronRightIcon, PanelRightIcon, XIcon } from "@ashlar-ui/ui/icons";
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

  onSettled(() => {
    const desktop = matchMedia("(width >= 48rem)");
    const sync = () => { if (desktop.matches) onOpenChange(false); };
    desktop.addEventListener("change", sync);
    return () => desktop.removeEventListener("change", sync);
  });

  return (
    <Drawer open={open()} onOpenChange={onOpenChange}>
      <DrawerTrigger as={Button} variant="ghost" size="icon-sm" aria-label={t.openNav} class="md:hidden">
        <PanelRightIcon />
      </DrawerTrigger>
      <DrawerContent showClose={false} class="max-w-76 border border-border/60">
        <nav data-mobile-nav aria-label={t.docs} class="flex min-h-0 flex-1 flex-col">
          <div class="flex flex-col gap-3 border-b border-border/60 p-3">
            <div class="flex items-center gap-2 ps-1">
              <AshlarMark size={22} />
              <DrawerTitle class="text-ui-lg font-semibold tracking-tight">AshlarUI</DrawerTitle>
              <DrawerClose as={Button} variant="ghost" size="icon-sm" aria-label={t.closeNav} class="ms-auto">
                <XIcon />
              </DrawerClose>
            </div>
            <SearchField
              value={query()}
              onChange={value => setQuery(value)}
              placeholder={t.filterNav}
              aria-label={t.filterNav}
              class="bg-secondary shadow-none focus-key-within:bg-focus-highlight dark:bg-secondary"
            />
          </div>

          <DrawerBody class="p-2">
            <For each={shown()}>
              {(g, i) => (
                <section
                  class="mb-1 animate-in fade-in-0 slide-in-from-left-2 fill-mode-both duration-300 motion-reduce:animate-none"
                  style={{ "animation-delay": `${Math.min(i(), 8) * 30}ms` }}
                >
                  <Button variant="ghost"
                    aria-expanded={isOpen(g.title) ? "true" : "false"}
                    onClick={() => void toggle(g.title)}
                    class="sticky top-0 z-10 w-full justify-start rounded-md bg-popover px-2 text-ui-xs tracking-wide text-muted-foreground uppercase hover:bg-popover hover:text-foreground aria-expanded:bg-popover"
                  >
                    <ChevronRightIcon
                      class={cn("size-3 transition-transform duration-200 ease-(--ease-ash)", isOpen(g.title) && "rotate-90")}
                    />
                    {g.title}
                    <span class="ms-auto font-mono text-[10px] tabular-nums opacity-60">{g.links.length}</span>
                  </Button>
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
          </DrawerBody>
        </nav>
      </DrawerContent>
    </Drawer>
  );
}
