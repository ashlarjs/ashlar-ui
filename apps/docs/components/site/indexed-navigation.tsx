import type { JSX } from "@solidjs/web";
import { warmRoute } from "@/lib/route-cache";
import { Errored, Show, untrack, createSignal, onSettled, type Component } from "solid-js";
import {
  BookIcon, BoxIcon, SlidersIcon, PanelRightIcon, GridIcon, NavigationIcon, TypeIcon,
  PlayIcon, SparklesIcon, TableIcon, ChartIcon, BotIcon, FolderIcon, FileTextIcon,
} from "@ashlar-ui/ui/icons";
import { BorderBeam } from "@ashlar-ui/ui/components/border-beam";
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
              <span title={props.labels.pro} aria-label={props.labels.pro} class="ms-auto inline-flex shrink-0 items-center text-violet-600 transition-opacity duration-quick opacity-85 group-hover/row:opacity-100 dark:text-violet-400">
                <AshlarMark size={11} />
              </span>
            );
            if (link.isNew) return <parts.SidebarNote>{props.labels.new}</parts.SidebarNote>;
          },
          badge: link.isPro ? () => (
            <span
              class="inline-flex h-4.5 shrink-0 items-center gap-1 rounded-control-sm px-1.5 font-[Inter_Variable,Inter,sans-serif] text-[10px] leading-none font-semibold tracking-normal [--pro-a:#0284c7] [--pro-b:#7c3aed] [--pro-c:#db2777] dark:[--pro-a:#38bdf8] dark:[--pro-b:#a78bfa] dark:[--pro-c:#f472b6]"
              style={{
                background: "color-mix(in oklab, var(--pro-b) 10%, transparent)",
                "box-shadow": "inset 0 0 0 1px color-mix(in oklab, var(--pro-b) 35%, transparent)",
              }}
            >
              <AshlarMark size={10} class="shrink-0 text-violet-600 dark:text-violet-400" />
              <span
                style={{
                  "background-image": "linear-gradient(95deg, var(--pro-a), var(--pro-b) 55%, var(--pro-c))",
                  "-webkit-background-clip": "text",
                  "background-clip": "text",
                  color: "transparent",
                }}
              >
                {props.labels.pro}
              </span>
            </span>
          ) : link.isNew ? () => <parts.SidebarNote class="ms-0">{props.labels.new}</parts.SidebarNote> : undefined,
          previewClass: undefined,
          previewOverlay: link.isPro
            ? () => <BorderBeam duration={8} length={90} width={1} color="oklch(0.72 0.19 290)" class="pointer-events-none !absolute inset-0 z-10 rounded-[inherit]" />
            : link.isNew
              ? () => <BorderBeam duration={6} length={80} width={1} color="color-mix(in oklab, var(--foreground) 55%, transparent)" class="pointer-events-none !absolute inset-0 z-10 rounded-[inherit]" />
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
