import { createMemo, createSignal, Show } from "solid-js";
import { Area, AreaChart, ChartTooltip, Grid, XAxis, YAxis } from "@ashlar-ui/ui/components/charts/area-chart";
import { Badge } from "@ashlar-ui/ui/components/badge";
import { Button } from "@ashlar-ui/ui/components/button";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
import { StatCardDelta } from "@ashlar-ui/ui/components/stat-card";
import { Switch } from "@ashlar-ui/ui/components/switch";
import { ThinkingLoader } from "@ashlar-ui/ui/components/thinking-loader";
import { ArrowUpRightIcon, ChartIcon, Columns2Icon, SparklesIcon } from "@ashlar-ui/ui/icons";
import { AccentPicker, ThemeSwitch } from "@/components/site/theme-controls";
import { localize, tOf, type Dict, type Locale } from "@/lib/i18n";
import { createQueryState } from "@/lib/query-state";
import KanbanDemo from "@/registry/examples/kanban-demo";
import HeroApp from "./hero-app";

type Labels = Dict["showcase"];

let seed = 215;
const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
const history = Array.from({ length: 180 }, (_, i) => {
  const visitors = Math.round(650 + i * 6 + 180 * Math.sin(i * 0.47) + 630 * noise() + 205 * Math.cos(i * 0.22));
  const signups = Math.round(visitors * (0.12 + 0.035 * Math.sin(i * 0.68)));
  return { date: new Date(2026, 0, i + 1), visitors, signups, sales: Math.round(signups * 0.19) };
});

function AnalyticsStage(props: { labels: Labels }) {
  const t = props.labels;
  const [range, setRange] = createQueryState<string>("range", {
    defaultValue: "30",
    parse: (raw) => (raw === "7" || raw === "30" || raw === "90" ? raw : null),
  });
  const rows = createMemo(() => history.slice(-Number(range())));
  const metrics = createMemo(() =>
    (["visitors", "signups", "sales"] as const).map((key) => {
      const sum = (days: typeof history) => days.reduce((total, day) => total + day[key], 0);
      const total = sum(rows());
      const previous = sum(history.slice(-2 * rows().length, -rows().length));
      return { name: t[key], total: total.toLocaleString("en-US"), delta: Math.round((total / previous - 1) * 1000) / 10 };
    }),
  );
  return (
    <div data-demo class="flex h-full flex-col rounded-2xl bg-shell shadow-surface">
      <div class="flex items-center justify-between px-4 py-3">
        <div class="flex items-center gap-2 text-ui font-semibold tracking-tight">
          <span class="size-2 rounded-full bg-primary" />
          Lumen <span class="hidden font-normal text-muted-foreground sm:inline">/ {t.analytics}</span>
        </div>
        <SegmentedControl
          size="sm"
          ariaLabel={t.range}
          value={range()}
          onChange={setRange}
          options={["7", "30", "90"].map((value) => ({ value, label: value + "D" }))}
        />
      </div>
      <div class="flex flex-1 flex-col px-4 pb-4">
        <div class="mb-4 grid grid-cols-3 gap-2.5">
          {metrics().map((m) => (
            <div class="rounded-xl bg-secondary/50 px-3 py-2.5">
              <div class="text-ui-xs text-muted-foreground">{m.name}</div>
              <div class="mt-1 flex flex-wrap items-center gap-x-1.5 text-base font-semibold tracking-tight tabular-nums sm:text-xl">
                {m.total}
                <StatCardDelta value={m.delta} />
              </div>
            </div>
          ))}
        </div>
        <AreaChart data={rows()} height={300} yDomainMode="floating" aria-label={t.visitors}>
          <Grid />
          <Area dataKey="visitors" label={t.visitors} fill="var(--primary)" />
          <XAxis />
          <YAxis />
          <ChartTooltip />
        </AreaChart>
      </div>
    </div>
  );
}

export default function LandingHeroBento(props: { locale: Locale }) {
  const t = tOf(() => props.locale);
  const labels = t.showcase;
  const [mode, setMode] = createQueryState<string>("stage", {
    defaultValue: "analytics",
    parse: (raw) => (raw === "analytics" || raw === "board" || raw === "agent" ? raw : null),
  });
  const [liveRun, setLiveRun] = createSignal(true);
  const [motionPreset, setMotionPreset] = createSignal("glide");
  const demos = [
    { value: "analytics", get title() { return labels.analytics; }, icon: ChartIcon, slug: "area-chart" },
    { value: "board", get title() { return labels.board; }, icon: Columns2Icon, slug: "kanban" },
    { value: "agent", get title() { return labels.agent; }, icon: SparklesIcon, slug: "agent-log" },
  ];
  const active = () => demos.find((item) => item.value === mode())!;

  return (
    <div>
      {/* Studio mode bar */}
      <div class="mb-3 flex flex-wrap items-center justify-between gap-3 ps-1">
        <SegmentedControl
          ariaLabel={labels.title}
          value={mode()}
          onChange={setMode}
          options={demos.map((d) => ({
            value: d.value,
            label: (
              <span class="flex items-center gap-1.5">
                <d.icon class="size-3.5 max-sm:hidden" />
                {d.title}
              </span>
            ),
          }))}
        />
        <div class="flex items-center gap-3">
          <span class="hidden items-center gap-1.5 font-mono text-ui-xs text-muted-foreground md:inline-flex">
            <span class="size-1.5 rounded-full bg-success" />
            SolidJS 2 · Interactive Stage
          </span>
          <a
            aria-label={labels.view + " · " + active().title}
            href={localize("/docs/" + active().slug + "/", props.locale)}
            class="inline-flex h-8 items-center gap-1 rounded-control px-2.5 text-ui-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <span>{labels.view}</span>
            <ArrowUpRightIcon class="size-3.5" />
          </a>
        </div>
      </div>

      {/* 12-column asymmetric borderless Bento stage */}
      <div class="grid gap-3.5 lg:grid-cols-12">
        {/* Main live interactive workbench (8 cols) */}
        <div
          class={
            "relative isolate overflow-hidden rounded-2xl lg:col-span-8 " +
            (mode() === "agent" ? "bg-shell p-2.5 sm:p-4" : "")
          }
        >
          <Show when={mode() === "agent"}>
            <HeroApp caption={t.heroCaption} />
          </Show>
          <Show when={mode() === "analytics"}>
            <AnalyticsStage labels={labels} />
          </Show>
          <Show when={mode() === "board"}>
            <div class="overflow-x-auto rounded-2xl bg-shell p-3 shadow-surface lg:[&_[data-slot=kanban-column]]:min-w-0 lg:[&_[data-slot=kanban-column]]:flex-1">
              <KanbanDemo />
            </div>
          </Show>
        </div>

        {/* Right rail: two tactile play-in-place borderless Bento modules (4 cols) */}
        <div class="grid gap-3.5 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
          {/* Cell 01: Live Token & Accent Studio */}
          <div data-demo class="flex flex-col justify-between rounded-2xl bg-shell p-5 dark:bg-card/85">
            <div class="flex items-center justify-between font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
              <span>01 / {t.accent}</span>
              <ThemeSwitch locale={props.locale} />
            </div>
            <div class="my-4 flex flex-col gap-3">
              <AccentPicker size="tile" locale={props.locale} class="[&_.accent-sample]:[--focus-border-solid:var(--shell)] dark:[&_.accent-sample]:[--focus-border-solid:var(--card)]" />
              <div class="flex flex-wrap items-center gap-2 pt-1">
                <Button size="sm">Deploy</Button>
                <Button size="sm" variant="secondary">Inspect</Button>
                <Badge size="sm" live>Live</Badge>
              </div>
            </div>
            <p class="text-ui-xs leading-relaxed text-muted-foreground">
              {t.themeLede}
            </p>
          </div>

          {/* Cell 02: Live Agent & Motion Telemetry */}
          <div data-demo class="flex flex-col justify-between rounded-2xl bg-shell p-5 dark:bg-card/85">
            <div class="flex items-center justify-between font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
              <span>02 / AGENT STATE</span>
              <span class="tabular-nums text-foreground/80">60fps</span>
            </div>
            <div class="my-4 flex flex-col gap-3">
              <div class="flex items-center justify-between rounded-xl bg-secondary/60 px-3.5 py-2.5">
                <div class="min-w-0">
                  <Show
                    when={liveRun()}
                    fallback={<span class="text-ui-sm font-medium text-muted-foreground">Idle · awaiting prompt</span>}
                  >
                    <ThinkingLoader
                      phases={motionPreset() === "glide" ? ["Streaming tool trace", "Syncing step status"] : ["Evaluating reactive graph", "Patching 1 DOM node"]}
                    />
                  </Show>
                </div>
                <Switch checked={liveRun()} onChange={setLiveRun} aria-label="Toggle live agent state" />
              </div>
              <SegmentedControl
                size="sm"
                ariaLabel="Motion telemetry preset"
                value={motionPreset()}
                onChange={setMotionPreset}
                options={[
                  { value: "glide", label: "Trace" },
                  { value: "graph", label: "Graph" },
                ]}
              />
            </div>
            <a
              href={localize("/docs/agent-log/", props.locale)}
              class="inline-flex items-center justify-between text-ui-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <span>Explore Agents & Motion</span>
              <ArrowUpRightIcon class="size-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
