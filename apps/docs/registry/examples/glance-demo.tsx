import { createSignal, For, Show } from "solid-js";
import { Badge } from "@ashlar-ui/ui/components/badge";
import { Button } from "@ashlar-ui/ui/components/button";
import { Kbd } from "@ashlar-ui/ui/components/kbd";
import { Progress } from "@ashlar-ui/ui/components/progress";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
import { ArrowUpRightIcon, EyeIcon } from "@ashlar-ui/ui/icons";
import { GlanceLink, GlanceProvider, type GlanceTarget } from "@ashlar-ui/ui/components/glance";

type DocEntry = {
  id: string;
  title: string;
  href: string;
  category: string;
  summary: string;
  progress?: number;
  bullets: string[];
};

const DOCS: DocEntry[] = [
  {
    id: "progress",
    title: "Progress",
    href: "/docs/progress",
    category: "Display",
    summary: "A split bar with a spring fill, tabular counting value and a quiet indeterminate sweep.",
    progress: 68,
    bullets: [
      "Split track separates filled progress from remaining capacity without heavy borders.",
      "Spring transitions settle cleanly with zero bounce on value updates.",
      "Supports determinate, indeterminate and reduced-motion states.",
    ],
  },
  {
    id: "tabs",
    title: "Tabs",
    href: "/docs/tabs",
    category: "Navigation",
    summary: "Ghost pill tabs with a gliding indicator and ink that tracks the active chip.",
    bullets: [
      "Kobalte owns roving arrow keys, Home/End and ARIA tablist relationships.",
      "The panel served with the page renders immediately without a load-time fade.",
      "Supports horizontal, vertical and fitted pill variants.",
    ],
  },
  {
    id: "sidebar-index",
    title: "Sidebar Index",
    href: "/docs/sidebar-index",
    category: "Navigation · Pro",
    summary: "A searchable navigation tree with a dynamic floating section rail for long sidebars.",
    bullets: [
      "Tracks the visible section independently of the active route while scrolling.",
      "Hover previews mount only the active example on demand.",
      "Keyboard-navigable section rail with instant jump and expand-all.",
    ],
  },
];

function EntryPreview(props: { entry: DocEntry }) {
  const [pct, setPct] = createSignal(props.entry.progress ?? 68);
  const [tab, setTab] = createSignal("overview");

  return (
    <div class="mx-auto flex max-w-2xl flex-col gap-6 p-6 sm:p-8">
      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2">
          <Badge variant="chip">{props.entry.category}</Badge>
          <span class="font-mono text-ui-xs text-muted-foreground">{props.entry.href}</span>
        </div>
        <h2 class="font-heading text-2xl font-semibold tracking-tight text-foreground">{props.entry.title}</h2>
        <p class="text-ui-lg leading-relaxed text-muted-foreground">{props.entry.summary}</p>
      </div>

      <div class="flex flex-col gap-4 frame-2xl frame-p-4 bg-card shadow-raised">
        <Show when={props.entry.id === "progress"}>
          <div class="flex items-center justify-between text-ui">
            <span class="font-medium text-foreground">Interactive preview inside Glance</span>
            <span class="font-mono text-ui-sm text-muted-foreground tabular-nums">{pct()}%</span>
          </div>
          <Progress value={pct()} />
          <div class="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => setPct((v) => Math.max(10, v - 20))}>
              -20%
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setPct((v) => Math.min(100, v + 20))}>
              +20%
            </Button>
          </div>
        </Show>

        <Show when={props.entry.id !== "progress"}>
          <div class="flex items-center justify-between gap-3">
            <span class="text-ui font-medium text-foreground">Interactive state stays alive in Glance</span>
            <SegmentedControl
              ariaLabel="Preview section"
              size="sm"
              value={tab()}
              onChange={setTab}
              options={[
                { value: "overview", label: "Overview" },
                { value: "notes", label: "Notes" },
              ]}
            />
          </div>
          <p class="text-ui leading-relaxed text-muted-foreground">
            {tab() === "overview"
              ? "Press Escape or click the backdrop to return to your exact reading position. Press Cmd/Ctrl + Enter or click Expand on the floating rail to promote this preview into a full page."
              : "Because this view is rendered directly as SolidJS JSX, it shares theme tokens, reactivity and focus management with zero iframe overhead."}
          </p>
        </Show>
      </div>

      <ul class="flex flex-col gap-2.5 text-ui text-muted-foreground">
        <For each={props.entry.bullets}>
          {(item) => (
            <li class="flex items-start gap-2.5">
              <span aria-hidden="true" class="mt-2 size-1.5 shrink-0 rounded-full bg-border-strong" />
              <span>{item}</span>
            </li>
          )}
        </For>
      </ul>
    </div>
  );
}

export default function GlanceDemo() {
  const [promoted, setPromoted] = createSignal<string | null>(null);
  const byHref = new Map(DOCS.map((d) => [d.href, d]));

  const resolve = (target: GlanceTarget): GlanceTarget => {
    const entry = target.href ? byHref.get(target.href) : undefined;
    if (!entry) return target;
    return {
      ...target,
      title: entry.title,
      subtitle: entry.href,
      render: () => <EntryPreview entry={entry} />,
    };
  };

  return (
    <GlanceProvider
      resolve={resolve}
      onExpand={(target) => setPromoted(target.title ?? target.href ?? "Page")}
    >
      <div class="flex w-full max-w-xl flex-col gap-4">
        <div class="flex flex-col gap-2 frame-2xl frame-p-4 bg-card shadow-raised">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-ui font-semibold text-foreground">Reading notes</span>
            <span class="inline-flex items-center gap-1.5 text-ui-xs text-muted-foreground">
              <Kbd size="sm">⌥</Kbd>
              <span>+ Click any link, or click Peek</span>
            </span>
          </div>
          <p class="text-ui leading-relaxed text-muted-foreground">
            Compose dense interfaces with{" "}
            <a
              href="/docs/tabs"
              onClick={(e) => {
                e.preventDefault();
                setPromoted("Tabs (navigated)");
              }}
              class="font-medium text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground"
            >
              Tabs
            </a>
            ,{" "}
            <a
              href="/docs/progress"
              onClick={(e) => {
                e.preventDefault();
                setPromoted("Progress (navigated)");
              }}
              class="font-medium text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground"
            >
              Progress
            </a>{" "}
            and{" "}
            <a
              href="/docs/sidebar-index"
              onClick={(e) => {
                e.preventDefault();
                setPromoted("Sidebar Index (navigated)");
              }}
              class="font-medium text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground"
            >
              Sidebar Index
            </a>{" "}
            without breaking your reading flow.
          </p>
        </div>

        <div class="grid gap-2 sm:grid-cols-3">
          <For each={DOCS}>
            {(entry) => (
              <GlanceLink
                href={entry.href}
                trigger="click"
                cue={false}
                glanceTitle={entry.title}
                glanceSubtitle={entry.href}
                render={() => <EntryPreview entry={entry} />}
                class="group flex flex-col gap-1.5 frame-xl frame-p-3 bg-card text-start no-underline shadow-raised transition-[background-color,transform] duration-instant hover:bg-secondary/70 active:scale-[0.98]"
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="text-ui font-medium text-foreground">{entry.title}</span>
                  <EyeIcon class="size-3.5 text-muted-foreground transition-colors group-hover:text-foreground" />
                </div>
                <span class="line-clamp-2 text-ui-xs leading-snug text-muted-foreground">{entry.summary}</span>
              </GlanceLink>
            )}
          </For>
        </div>

        <Show when={promoted()}>
          {(dest) => (
            <div class="flex items-center justify-between gap-2 rounded-xl bg-secondary/70 px-3.5 py-2 text-ui-sm text-foreground">
              <span class="inline-flex items-center gap-1.5 truncate">
                <ArrowUpRightIcon class="size-3.5 shrink-0 text-muted-foreground" />
                Promoted to <strong class="font-medium">{dest()}</strong>
              </span>
              <button
                type="button"
                onClick={() => setPromoted(null)}
                class="cursor-pointer text-ui-xs text-muted-foreground hover:text-foreground"
              >
                Dismiss
              </button>
            </div>
          )}
        </Show>
      </div>
    </GlanceProvider>
  );
}
