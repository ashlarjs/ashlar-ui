import { For } from "solid-js";
import { Marquee } from "@ashlar-ui/ui/components/marquee";
import {
  BotIcon,
  BoxIcon,
  CalendarDaysIcon,
  ChartIcon,
  ClockIcon,
  CodeIcon,
  ExternalLinkIcon,
  FilterIcon,
  FolderIcon,
  GridIcon,
  NavigationIcon,
  SlidersIcon,
  SparklesIcon,
  TableIcon,
  TerminalIcon,
} from "@ashlar-ui/ui/icons";
import type { Component } from "solid-js";
import { useLocalize } from "@/lib/i18n";

type Chip = {
  title: string;
  category: string;
  href: string;
  icon: Component<{ class?: string }>;
  pro?: boolean;
};

const ROW_A: Chip[] = [
  { title: "Generative UI", category: "Agents", href: "/docs/generative-ui", icon: BotIcon },
  { title: "Candlestick Chart", category: "Charts", href: "/docs/candlestick-chart", icon: ChartIcon },
  { title: "Kanban Board", category: "Data", href: "/docs/kanban", icon: GridIcon },
  { title: "Event Calendar", category: "Data", href: "/docs/event-calendar", icon: CalendarDaysIcon },
  { title: "Command Palette", category: "Overlays", href: "/docs/command", icon: TerminalIcon },
  { title: "File Tree", category: "Navigation", href: "/docs/file-tree", icon: FolderIcon },
  { title: "Data Grid", category: "Pro", href: "/docs/pro", icon: TableIcon, pro: true },
  { title: "Thinking Loader", category: "Agents", href: "/docs/thinking-loader", icon: SparklesIcon },
  { title: "Sankey Chart", category: "Charts", href: "/docs/sankey-chart", icon: ChartIcon },
  { title: "Code Block", category: "Text", href: "/docs/code-block", icon: CodeIcon },
];

const ROW_B: Chip[] = [
  { title: "Sidebar Index", category: "Pro", href: "/docs/pro", icon: NavigationIcon, pro: true },
  { title: "Gantt Timeline", category: "Data", href: "/docs/gantt", icon: ClockIcon },
  { title: "Glance Preview", category: "Pro", href: "/docs/pro", icon: ExternalLinkIcon, pro: true },
  { title: "Chat Composer", category: "Agents", href: "/docs/chat-composer", icon: BotIcon },
  { title: "Live Line Chart", category: "Charts", href: "/docs/live-line-chart", icon: ChartIcon },
  { title: "Palette Picker", category: "Forms", href: "/docs/palette-picker", icon: SlidersIcon },
  { title: "Query Builder", category: "Pro", href: "/docs/pro", icon: FilterIcon, pro: true },
  { title: "Border Beam", category: "Effects", href: "/docs/border-beam", icon: BoxIcon },
  { title: "P&L Calendar", category: "Pro", href: "/docs/pro", icon: CalendarDaysIcon, pro: true },
  { title: "Tree View", category: "Navigation", href: "/docs/tree-view", icon: FolderIcon },
];

function ChipItem(props: { item: Chip }) {
  const Icon = props.item.icon;
  const withBase = useLocalize();
  return (
    <a
      href={withBase(props.item.href)}
      class="group inline-flex shrink-0 items-center gap-2.5 rounded-full bg-card/80 py-2 ps-3 pe-4 text-ui-sm font-medium text-foreground shadow-[inset_0_0_0_1px_var(--border)] backdrop-blur-sm transition-[background-color,transform,box-shadow] duration-quick outline-none hover:-translate-y-0.5 hover:bg-card hover:shadow-[inset_0_0_0_1px_var(--border-strong),0_8px_20px_-10px_oklch(0%_0_0/0.25)] focus-key:focus-border motion-reduce:hover:translate-y-0"
    >
      <span class="grid size-6 place-items-center rounded-full bg-secondary/90 text-muted-foreground transition-colors group-hover:text-foreground">
        <Icon class="size-3.5" />
      </span>
      <span class="whitespace-nowrap">{props.item.title}</span>
      <span
        class={
          props.item.pro
            ? "rounded-full bg-primary-subtle px-2 py-0.5 font-mono text-[10px] font-medium text-primary-text"
            : "font-mono text-[10px] text-muted-foreground/75"
        }
      >
        {props.item.category}
      </span>
    </a>
  );
}

/** Dual counter-flowing infinite marquee of AshlarUI components; pauses on hover/focus. */
export default function LandingMarquee() {
  return (
    <div class="flex flex-col gap-3 py-2" aria-label="Component showcase ticker">
      <Marquee direction="left" duration={42} gap="0.75rem">
        <For each={ROW_A}>{(item) => <ChipItem item={item} />}</For>
      </Marquee>
      <Marquee direction="right" duration={48} gap="0.75rem">
        <For each={ROW_B}>{(item) => <ChipItem item={item} />}</For>
      </Marquee>
    </div>
  );
}
