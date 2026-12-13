import { createMemo, createSignal, Show } from "solid-js";
import { Area, AreaChart, ChartTooltip, Grid, XAxis, YAxis } from "@ashlar-ui/ui/components/charts/area-chart";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
import { StatCardDelta } from "@ashlar-ui/ui/components/stat-card";
import { ArrowUpRightIcon, ChartIcon, Columns2Icon, SparklesIcon } from "@ashlar-ui/ui/icons";
import { localize, ui, type Dict, type Locale } from "@/lib/i18n";
import KanbanDemo from "@/registry/examples/kanban-demo";
import HeroApp from "./hero-app";

type Labels = Dict["showcase"];

// Keep both the selected period and the preceding period for comparisons.
let seed = 215;
const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
const history = Array.from({ length: 180 }, (_, i) => {
  const visitors = Math.round(650 + i * 6 + 180 * Math.sin(i * .47) + 630 * noise() + 205 * Math.cos(i * .22));
  const signups = Math.round(visitors * (.12 + .035 * Math.sin(i * .68)));
  return { date: new Date(2026, 0, i + 1), visitors, signups, sales: Math.round(signups * .19) };
});

function Analytics(props: { labels: Labels }) {
  const t = props.labels;
  const [range, setRange] = createSignal("30");
  const rows = createMemo(() => history.slice(-Number(range())));
  const metrics = createMemo(() => (["visitors", "signups", "sales"] as const).map(key => {
    const sum = (days: typeof history) => days.reduce((total, day) => total + day[key], 0);
    const total = sum(rows());
    const previous = sum(history.slice(-2 * rows().length, -rows().length));
    return { name: t[key], total: total.toLocaleString("en-US"), delta: Math.round((total / previous - 1) * 1000) / 10 };
  }));
  const channels = [t.direct, t.search, t.referrals, t.social, t.email];
  const shares = { "7": [42, 28, 16, 9, 5], "30": [38, 30, 17, 11, 4], "90": [34, 32, 18, 10, 6] };
  return (
    <div data-demo class="rounded-2xl bg-background shadow-xl ring-1 ring-foreground/10">
      <div class="flex items-center justify-between border-b px-3 py-3 sm:px-6">
        <div class="flex items-center gap-2 font-semibold tracking-tight">
          <svg aria-hidden="true" viewBox="0 0 24 24" class="size-6 fill-info"><path d="M1 21 7 8h4L5 21zm7 0L17 2h4l-9 19zm7 0 5-11h4l-5 11z"/></svg>
          Lumen <span class="hidden font-normal text-muted-foreground sm:inline"> / {t.analytics}</span>
        </div>
        <SegmentedControl ariaLabel={t.range} value={range()} onChange={setRange}
          options={Object.keys(shares).map(value => ({ value, label: value + "D" }))} />
      </div>
      <div class="grid md:grid-cols-[minmax(0,1fr)_30%]">
        <div class="min-w-0 p-3 sm:p-6">
          <div class="mb-4 grid grid-cols-3 gap-2">
            {metrics().map(m => <div>
              <div class="text-xs text-muted-foreground sm:text-sm">{m.name}</div>
              <div class="mt-1 flex flex-wrap items-center gap-x-2 text-lg font-semibold tracking-tight tabular-nums sm:text-2xl">
                {m.total}<StatCardDelta value={m.delta} />
              </div>
            </div>)}
          </div>
          <AreaChart data={rows()} height={210} yDomainMode="floating" aria-label={t.visitors}>
            <Grid />
            <Area dataKey="visitors" label={t.visitors} fill="var(--info)" />
            <XAxis /><YAxis /><ChartTooltip />
          </AreaChart>
        </div>
        <div class="hidden flex-col justify-between border-s p-6 md:flex">
          <h2 class="text-sm font-medium">{t.sources}</h2>
          {channels.map((name, i) => {
            const share = () => shares[range() as keyof typeof shares][i];
            return <div>
              <div class="mb-2 flex justify-between text-[13px]"><span>{name}</span><span class="tabular-nums text-muted-foreground">{share()}%</span></div>
              <div class="h-1.5 rounded-full bg-muted"><div class="h-full rounded-full" style={{width: share() + "%", background: "var(--chart-" + (i+1) + ")"}} /></div>
            </div>;
          })}
        </div>
      </div>
    </div>
  );
}

function ArchitecturalBackdrop() {
  return (
    <div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* Subtle architectural hairline grid fading cleanly toward the frame perimeter. */}
      <div
        class="absolute inset-0 opacity-75 dark:opacity-55"
        style={{
          "background-image":
            "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
          "background-size": "32px 32px",
          "mask-image": "radial-gradient(ellipse 88% 82% at 50% 42%, black 22%, transparent 92%)",
        }}
      />
      {/* Quiet top-edge surface wash tinted gently by the active accent token. */}
      <div
        class="absolute inset-x-0 top-0 h-72"
        style={{
          background:
            "radial-gradient(ellipse 68% 72% at 50% 0%, color-mix(in oklab, var(--primary) 8%, transparent), transparent 74%)",
        }}
      />
      {/* Top inner hairline highlight for crisp studio depth on dark and light surfaces. */}
      <div
        class="absolute inset-x-10 top-0 h-px"
        style={{
          background:
            "linear-gradient(to right, transparent, color-mix(in oklab, var(--foreground) 16%, transparent), transparent)",
        }}
      />
    </div>
  );
}

export default function Showcase(props: { locale: Locale }) {
  const t = ui(props.locale);
  const labels = t.showcase;
  const [mode, setMode] = createSignal("analytics");
  const demos = [
    { value: "analytics", title: labels.analytics, icon: ChartIcon, slug: "area-chart" },
    { value: "board", title: labels.board, icon: Columns2Icon, slug: "kanban" },
    { value: "agent", title: labels.agent, icon: SparklesIcon, slug: "agent-log" },
  ];
  const active = () => demos.find(item => item.value === mode())!;
  return (
    <div class="mt-8 lg:mt-10">
      <div class="mb-3 flex items-center justify-between gap-2">
        <SegmentedControl ariaLabel={labels.title} value={mode()} onChange={setMode}
          options={demos.map(d => ({value: d.value, label: <span class="flex items-center gap-1.5"><d.icon class="size-4 max-sm:hidden"/>{d.title}</span>}))} />
        <a aria-label={labels.view + " · " + active().title} href={localize("/docs/" + active().slug + "/", props.locale)}
          class="flex size-8 items-center justify-center gap-1 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:w-auto sm:px-1.5">
          <span class="max-sm:hidden">{labels.view}</span><ArrowUpRightIcon class="size-4" />
        </a>
      </div>
      <div class="relative isolate overflow-hidden rounded-2xl border border-border bg-shell p-2.5 sm:rounded-3xl sm:p-6 lg:p-9">
        <ArchitecturalBackdrop />
        <div class="relative mx-auto max-w-[60rem]">
          <Show when={mode() === "analytics"}><Analytics labels={labels} /></Show>
          <Show when={mode() === "board"}><div class="overflow-x-auto rounded-2xl bg-background p-3 shadow-xl ring-1 ring-foreground/10 lg:[&_[data-slot=kanban-column]]:min-w-0 lg:[&_[data-slot=kanban-column]]:flex-1"><KanbanDemo /></div></Show>
          <Show when={mode() === "agent"}><HeroApp caption={t.heroCaption} /></Show>
        </div>
      </div>
    </div>
  );
}
