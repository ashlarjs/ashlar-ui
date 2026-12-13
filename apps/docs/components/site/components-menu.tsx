import type { JSX } from "@solidjs/web";
import { createSignal, onSettled, type Component } from "solid-js";
import { BorderBeam } from "@ashlar-ui/ui/components/border-beam";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuTrigger,
} from "@ashlar-ui/ui/components/navigation-menu";
import { Demo } from "@/components/docs/demo";
import { hasDemo, loadDemo } from "@/components/docs/demos";
import { AshlarMark } from "@/components/site/logo";

/*
 * The header's Components menu, built with the Pro Mega Menu. Pro source lives in the private
 * checkout, so it is globbed: builds without it get an empty map, and Header.astro shows the plain
 * Components link instead of this island.
 */
const pro = import.meta.glob<{ MegaMenuPanel: Component<Record<string, unknown>> }>("@ashlar-pro/src/components/mega-menu.tsx", { eager: true });
const MegaMenuPanel = Object.values(pro)[0]?.MegaMenuPanel;
const note = import.meta.glob<{ SidebarNote: Component<{ children: JSX.Element; class?: string }> }>("@ashlar-pro/src/components/sidebar-index.tsx", { eager: true });
const SidebarNote = Object.values(note)[0]?.SidebarNote;
export const hasMegaMenu = () => !!MegaMenuPanel;

export type MenuItem = { name: string; title: string; href: string; pro?: boolean; isNew?: boolean };
export type MenuCategory = { id: string; label: string; href: string; count: number; summary: string; page?: boolean; entries: MenuItem[] };

// Fit large examples without changing the layout that determines their natural size.
function MenuPreview(props: { item: MenuItem; width: string }) {
  let frame!: HTMLDivElement;
  let content!: HTMLDivElement;
  onSettled(() => {
    const observer = new ResizeObserver(() => {
      const scale = Math.min(1, frame.clientWidth * 0.92 / content.offsetWidth, frame.clientHeight / content.offsetHeight);
      if (Number.isFinite(scale)) content.style.transform = `scale(${scale})`;
    });
    observer.observe(frame);
    observer.observe(content);
    return () => observer.disconnect();
  });
  return (
    <div ref={frame} class="flex h-[90%] w-full items-center justify-center">
      <div ref={content} class={"flex shrink-0 items-center justify-center " + props.width}>
        <Demo id={props.item.name} pro={props.item.pro} />
      </div>
    </div>
  );
}

export default function ComponentsMenu(props: {
  label: string;
  current?: boolean;
  categories: MenuCategory[];
  all: { label: string; href: string; count: number };
  explore: string;
  proBadge: string;
  newBadge: string;
  locale: string;
}) {
  if (!MegaMenuPanel) return null;
  const categories = () =>
    props.categories.map((c) => ({
      ...c,
      entries: c.entries.map((e) => {
        const chart = c.id === "charts" && e.name !== "sparkline";
        const menu = e.name === "mega-menu";
        const width = c.page && !menu ? "w-[76rem]" : c.id === "data" ? "w-[52rem]" : "w-full";
        return {
          title: e.title,
          href: e.href,
          badge: e.pro
            ? () => (
                <span
                  class="ms-auto inline-flex h-4.5 shrink-0 items-center gap-1 rounded-control-sm px-1.5 font-[Inter_Variable,Inter,sans-serif] text-[10px] leading-none font-semibold tracking-normal [--pro-a:#0284c7] [--pro-b:#7c3aed] [--pro-c:#db2777] dark:[--pro-a:#38bdf8] dark:[--pro-b:#a78bfa] dark:[--pro-c:#f472b6]"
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
                    {props.proBadge}
                  </span>
                </span>
              )
            : e.isNew && SidebarNote
              ? () => <SidebarNote>{props.newBadge}</SidebarNote>
              : undefined,
          previewOverlay: e.pro
            ? () => <BorderBeam duration={8} length={90} width={1} color="oklch(0.72 0.19 290)" class="pointer-events-none !absolute inset-0 z-10 rounded-[inherit]" />
            : e.isNew
              ? () => <BorderBeam duration={6} length={80} width={1} color="color-mix(in oklab, var(--foreground) 55%, transparent)" class="pointer-events-none !absolute inset-0 z-10 rounded-[inherit]" />
              : undefined,
          // Responsive charts measure the transformed bounds themselves. Render at 1:1.
          // The menu demo is just a trigger row, even though it lives under Blocks.
          previewScale: chart || menu ? 1 : undefined,
          preview: () => chart ? (
            <div class="flex w-[90%] items-center justify-center [&_svg_text]:text-[8px] [&_[data-slot=chart-plot]~*]:hidden [&_[data-slot=heatmap]>:last-child]:hidden">
              <Demo id={e.name} options={e.name === "heatmap" ? { gap: 1 } : undefined} />
            </div>
          ) : <MenuPreview item={e} width={width} />,
        };
      }),
    }));
  // Kobalte focuses the trigger before opening on hover. That scripted focus
  // can match :focus-visible until the panel takes focus. Escape may come from the portal.
  const [pointerFocus, setPointerFocus] = createSignal(false);
  onSettled(() => {
    const keyboard = () => setPointerFocus(false);
    document.addEventListener("keydown", keyboard, true);
    return () => document.removeEventListener("keydown", keyboard, true);
  });

  // Only warm the first panel. Demo loads the other categories when they are mounted.
  const initial = props.categories[0];
  const preload = () => {
    for (const entry of initial?.entries ?? []) if (hasDemo(entry.name)) void loadDemo(entry.name);
  };
  return (
    <NavigationMenu aria-label={props.label} skipDelayDuration={120}>
      {/* This viewport has one panel. Keep previews mounted until the viewport exits,
          even if an animation inside a demo ends during dismissal. */}
      <NavigationMenuItem forceMount>
        <NavigationMenuTrigger
          data-focus="text"
          aria-current={props.current ? "page" : undefined}
          data-pointer-focus={pointerFocus() ? "" : undefined}
          onPointerEnter={() => {
            setPointerFocus(true);
            preload();
          }}
          onFocus={preload}
          class="h-8 gap-1 rounded-lg px-3 text-ui text-muted-foreground hover:bg-transparent hover:text-foreground focus-key:focus-underline data-expanded:bg-secondary data-expanded:text-foreground aria-[current=page]:bg-transparent aria-[current=page]:data-expanded:bg-secondary aria-[current=page]:text-foreground"
        >
          {props.label}
        </NavigationMenuTrigger>
        <NavigationMenuContent>
          <MegaMenuPanel
            categories={categories()}
            all={props.all}
            locale={props.locale}
            class="max-h-[calc(100svh-6rem)] overflow-y-auto overscroll-contain [&>div:first-child]:min-h-fit [&_[data-slot=mega-menu-categories]]:pe-2"
            previewScale={0.62}
            rows={3}
            defaultCategory={initial?.id}
            labels={{ explore: (c: string) => props.explore.replace("{0}", c) }}
          />
        </NavigationMenuContent>
      </NavigationMenuItem>
    </NavigationMenu>
  );
}
