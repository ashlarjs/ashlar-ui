import type { JSX } from "@solidjs/web";
import { warmRoute } from "@/lib/route-cache";
import { Errored, Show, untrack, createSignal, onSettled, type Component } from "solid-js";
import {
  BookIcon, BoxIcon, SlidersIcon, PanelRightIcon, GridIcon, NavigationIcon, TypeIcon,
  PlayIcon, SparklesIcon, TableIcon, ChartIcon, BotIcon, FolderIcon, FileTextIcon,
} from "@ashlar-ui/ui/icons";
import { hasDemo, loadedDemo, loadDemo } from "@/components/docs/demos";
import { AshlarMark } from "@/components/site/logo";
import type { NavCategory } from "@/lib/nav";

const pro = import.meta.glob<{
  SidebarIndex: Component<Record<string, unknown>>;
  SidebarNote: Component<{ children: JSX.Element; class?: string }>;
}>("@ashlar-pro/src/components/sidebar-index.tsx", { eager: true });
const parts = Object.values(pro)[0];
export const hasSidebarIndex = !!parts;

const icons: Record<string, typeof BookIcon> = {
  guides: BookIcon, Foundations: BoxIcon, Forms: SlidersIcon, Overlays: PanelRightIcon,
  Display: GridIcon, Navigation: NavigationIcon, Text: TypeIcon, Motion: PlayIcon,
  Effects: SparklesIcon, Data: TableIcon, Charts: ChartIcon, Agents: BotIcon,
  Blocks: FolderIcon, Templates: FileTextIcon,
};

export default function IndexedNavigation(props: {
  groups: (NavCategory & { id: string })[];
  current: string;
  overview: string;
  count: number;
  catalog: Record<string, [string, ...[string, string][]]>;
  labels: { navigation: string; filter: string; empty: string; jump: string; sections: string; previous: string; next: string; base: string; pro: string; new: string };
}) {
  const [current, setCurrent] = createSignal(untrack(() => props.current));
  const [query, setQuery] = createSignal("");
  const preloaded = new Set<string>();
  let intent: ReturnType<typeof setTimeout> | undefined;
  let lastHref: string | undefined;
  function warm(target: EventTarget | null) {
    const link = target instanceof Element ? target.closest<HTMLAnchorElement>("a[href]") : null;
    if (!link) return;
    const href = link.pathname;
    if (href === current() || href === lastHref || preloaded.has(href)) return;
    lastHref = href;
    clearTimeout(intent);
    intent = setTimeout(() => {
      preloaded.add(href);
      warmRoute(link.href);
      const name = href.split("/").filter(Boolean).pop();
      if (name && hasDemo(name) && !loadedDemo(name)) void loadDemo(name).catch(() => {});
    }, 60);
  }
  function cancelWarm() {
    clearTimeout(intent);
    lastHref = undefined;
  }
  onSettled(() => {
    const refresh = () => {
      setQuery("");
      setCurrent(location.pathname);
    };
    document.addEventListener("astro:after-swap", refresh);
    return () => {
      clearTimeout(intent);
      document.removeEventListener("astro:after-swap", refresh);
    };
  });
  // The Astro island persists for a single locale. Only query and current change on navigation.
  const sections = untrack(() => props.groups.map(group => {
    const Icon = icons[group.id] ?? FolderIcon;
    return {
      ...group,
      icon: () => <Icon class="size-4 shrink-0 text-muted-foreground" />,
      links: group.links.map(link => {
        const name = link.href.split("/").filter(Boolean).pop()!;
        const [description, ...examples] = props.catalog[name] ?? [""];
        const preview = (slug: string, title: string) => ({
          title,
          href: slug ? link.href + "#example-" + slug : link.href,
          render: () => <Specimen name={slug ? name + "/" + slug : name} category={group.id} />,
        });
        return {
          ...link,
          description,
          previews: group.id !== "guides" && hasDemo(name) ? [
            preview("", props.labels.base),
            ...examples.filter(([slug]) => hasDemo(name + "/" + slug)).map(([slug, title]) => preview(slug, title)),
          ] : undefined,
          keywords: link.isPro ? props.labels.pro : link.isNew ? props.labels.new : "",
          end: () => {
            if (link.href === props.overview) return <span class="ms-auto font-[Inter_Variable,Inter,sans-serif] text-[12px] font-[480] tracking-normal tabular-nums">{props.count}</span>;
            if (link.isPro) return (
              <span title={props.labels.pro} aria-label={props.labels.pro} class="ms-auto inline-flex shrink-0 items-center text-muted-foreground/75 transition-colors duration-quick group-hover/row:text-foreground">
                <AshlarMark size={11} />
              </span>
            );
            if (link.isNew) return <parts.SidebarNote>{props.labels.new}</parts.SidebarNote>;
          },
          badge: link.isPro ? () => (
            <span class="inline-flex h-4.5 shrink-0 items-center gap-1 rounded-control-sm bg-secondary/70 px-1.5 font-[Inter_Variable,Inter,sans-serif] text-[10px] leading-none font-medium tracking-normal text-foreground shadow-[inset_0_0_0_1px_var(--border-strong)]">
              <AshlarMark size={10} class="shrink-0 opacity-85" />
              {props.labels.pro}
            </span>
          ) : link.isNew ? () => <parts.SidebarNote class="ms-0">{props.labels.new}</parts.SidebarNote> : undefined,
          previewClass: link.isPro
            ? "relative overflow-hidden ring-1 ring-inset ring-foreground/15 before:content-[''] before:pointer-events-none before:absolute before:inset-x-6 before:top-0 before:z-10 before:h-px before:bg-[linear-gradient(90deg,transparent,color-mix(in_oklab,var(--foreground)_55%,transparent),transparent)]"
            : link.isNew
              ? "relative overflow-hidden before:content-[''] before:pointer-events-none before:absolute before:inset-x-6 before:top-0 before:z-10 before:h-px before:bg-[linear-gradient(90deg,transparent,rgba(56,189,248,0.8)_28%,rgba(167,139,250,0.95)_52%,rgba(244,114,182,0.8)_76%,transparent)] after:content-[''] after:pointer-events-none after:absolute after:inset-x-12 after:-top-2 after:h-5 after:rounded-full after:bg-violet-500/18 after:blur-md"
              : undefined,
        };
      }),
    };
  }));
  return (
    <div class="contents" onPointerOver={event => warm(event.target)} onPointerLeave={cancelWarm} onFocusIn={event => warm(event.target)}>
      <parts.SidebarIndex class="pt-1 pb-4 [&_[data-sidebar-scroll]]:pe-7" sections={sections} labels={props.labels}
        current={current()} query={query()} onQueryChange={setQuery} />
    </div>
  );
}

// Mount one real example only while its card is showing. Charts measure their own
// plot, so give them the final width instead of scaling their coordinate system.
function Specimen(props: { name: string; category: string }) {
  let frame!: HTMLDivElement;
  let content!: HTMLDivElement;
  const [failed, setFailed] = createSignal(false);
  const chart = () => props.category === "Charts";
  const width = () => chart() ? "100%" : props.category === "Blocks" ? "72rem" :
    props.category === "Data" ? "52rem" : props.name.startsWith("card/") ? "36rem" : "22rem";
  onSettled(() => {
    void loadDemo(props.name).catch(() => setFailed(true));
    const resize = new ResizeObserver(() => {
      const scale = Math.min(1, frame.clientWidth / content.offsetWidth, frame.clientHeight / content.offsetHeight);
      if (scale > 0) content.style.transform = `scale(${scale})`;
    });
    resize.observe(frame);
    resize.observe(content);
    return () => resize.disconnect();
  });
  return (
    <div ref={frame} class="flex h-[90%] w-[92%] items-center justify-center">
      <div ref={content} style={{ width: width() }} data-single={props.name === "card" ? "" : undefined}
        class="flex shrink-0 items-center justify-center [&_[data-slot=chart-plot]~*]:hidden data-single:[&>div>*:not(:first-child)]:hidden">
        <Errored fallback={<span>—</span>}>
          <Show when={loadedDemo(props.name)} keyed fallback={failed() ? "—" : <span class="h-8 w-32 rounded-md bg-secondary motion-safe:animate-pulse" />}>
            {Example => <Example />}
          </Show>
        </Errored>
      </div>
    </div>
  );
}
