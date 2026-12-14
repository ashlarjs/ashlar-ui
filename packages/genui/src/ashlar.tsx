/*
 * Curated AshlarUI Generative UI catalog (`ashlarLibrary`).
 * Wraps AshlarUI's real layout, typography, data, chart, and interactive form components
 * with flat, LLM-friendly schemas and streaming-tolerant rendering.
 */
import { createMemo, For, Show } from "solid-js";
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@ashlar-ui/ui/components/accordion";
import { Alert, AlertContent, AlertDescription, AlertIcon, AlertTitle } from "@ashlar-ui/ui/components/alert";
import { Badge } from "@ashlar-ui/ui/components/badge";
import { Button } from "@ashlar-ui/ui/components/button";
import { Card, CardContent } from "@ashlar-ui/ui/components/card";
import { Area } from "@ashlar-ui/ui/components/charts/area";
import { XAxis, YAxis } from "@ashlar-ui/ui/components/charts/axis";
import { Bar } from "@ashlar-ui/ui/components/charts/bar";
import { CartesianChart, chartColor, type Row } from "@ashlar-ui/ui/components/charts/chart";
import { Gauge } from "@ashlar-ui/ui/components/charts/gauge";
import { Grid as ChartGrid } from "@ashlar-ui/ui/components/charts/grid";
import { ChartLegend } from "@ashlar-ui/ui/components/charts/legend";
import { Line } from "@ashlar-ui/ui/components/charts/line";
import { PieChart } from "@ashlar-ui/ui/components/charts/pie-chart";
import { Sparkline } from "@ashlar-ui/ui/components/charts/sparkline";
import { ChartTooltip } from "@ashlar-ui/ui/components/charts/tooltip";
import { CodeBlock } from "@ashlar-ui/ui/components/code-block";
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateTitle,
} from "@ashlar-ui/ui/components/empty-state";
import { Field, FieldDescription, FieldLabel } from "@ashlar-ui/ui/components/field";
import { Input } from "@ashlar-ui/ui/components/input";
import { NativeSelect, NativeSelectOption } from "@ashlar-ui/ui/components/native-select";
import { Progress, ProgressLabel, ProgressValue } from "@ashlar-ui/ui/components/progress";
import { Separator } from "@ashlar-ui/ui/components/separator";
import {
  SimpleTable,
  SimpleTableBody,
  SimpleTableCaption,
  SimpleTableCell,
  SimpleTableHead,
  SimpleTableHeader,
  SimpleTableRow,
} from "@ashlar-ui/ui/components/simple-table";
import { Switch } from "@ashlar-ui/ui/components/switch";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ashlar-ui/ui/components/tabs";
import { cn } from "@ashlar-ui/ui/lib/utils";
import { createLibrary, defineComponent } from "./library";
import { isElementNode, s, type ElementNode } from "./schema";

/* ── Shared helpers ──────────────────────────────────────────────────────── */

const GAP_CLASS: Record<string, string> = {
  xs: "gap-1.5",
  sm: "gap-2.5",
  md: "gap-4",
  lg: "gap-6",
};

const ALIGN_CLASS: Record<string, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
};

const GRID_COLS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
};

type SeriesSpec = { label: string; values: number[]; color?: string };

function extractSeries(nodes: readonly unknown[]): SeriesSpec[] {
  const out: SeriesSpec[] = [];
  for (const n of nodes) {
    if (isElementNode(n) && n.type === "Series") {
      const label = typeof n.props.label === "string" ? n.props.label : `Series ${out.length + 1}`;
      const values = Array.isArray(n.props.values)
        ? n.props.values.map((v) => Number(v)).filter((v) => Number.isFinite(v))
        : [];
      const color = typeof n.props.color === "string" ? n.props.color : undefined;
      out.push({ label, values, color });
    } else if (typeof n === "object" && n !== null && Array.isArray((n as SeriesSpec).values)) {
      const rec = n as SeriesSpec;
      out.push({
        label: rec.label ?? `Series ${out.length + 1}`,
        values: rec.values.map((v) => Number(v)).filter((v) => Number.isFinite(v)),
        color: rec.color,
      });
    }
  }
  return out;
}

function buildChartRows(labels: readonly string[], seriesList: readonly SeriesSpec[]): Row[] {
  const count = Math.max(labels.length, ...seriesList.map((sr) => sr.values.length), 0);
  const rows: Row[] = [];
  for (let i = 0; i < count; i++) {
    const row: Row = { name: labels[i] ?? String(i + 1) };
    seriesList.forEach((sr, idx) => {
      const val = sr.values[i];
      if (val !== undefined) row[`s${idx}`] = val;
    });
    rows.push(row);
  }
  return rows;
}

function seriesColorToken(color: string | undefined, index: number): string {
  if (!color) return chartColor(index);
  if (color === "success") return "var(--success)";
  if (color === "warning") return "var(--warning)";
  if (color === "destructive") return "var(--destructive)";
  if (color === "info") return "var(--info)";
  if (color === "primary") return "var(--primary)";
  if (/^chart-[1-8]$/.test(color)) return `var(--${color})`;
  return chartColor(index);
}

/* ── Layout ──────────────────────────────────────────────────────────────── */

export const GenStack = defineComponent({
  name: "Stack",
  group: "Layout",
  description: "Flex container that arranges child components vertically (default) or horizontally.",
  props: s.object({
    children: s.array(s.node()),
    direction: s.enum(["vertical", "horizontal"]).default("vertical"),
    gap: s.enum(["xs", "sm", "md", "lg"]).default("md"),
    align: s.enum(["start", "center", "end", "stretch"]).optional(),
  }),
  component: ({ props, renderNode }) => (
    <div
      data-slot="genui-stack"
      class={cn(
        "flex min-w-0",
        props.direction === "horizontal" ? "flex-row flex-wrap" : "flex-col",
        GAP_CLASS[props.gap] ?? "gap-4",
        props.align ? ALIGN_CLASS[props.align] : props.direction === "horizontal" ? "items-center" : "items-stretch",
      )}
    >
      {renderNode(props.children)}
    </div>
  ),
});

export const GenGrid = defineComponent({
  name: "Grid",
  group: "Layout",
  description: "Responsive multi-column grid (1–4 columns) for KPI cards, charts, or panels.",
  props: s.object({
    children: s.array(s.node()),
    columns: s.number("Number of columns on desktop (1 to 4)").default(2),
    gap: s.enum(["xs", "sm", "md", "lg"]).default("md"),
  }),
  component: ({ props, renderNode }) => {
    const cols = Math.min(4, Math.max(1, Math.round(props.columns || 2)));
    return (
      <div
        data-slot="genui-grid"
        class={cn("grid min-w-0", GRID_COLS[cols] ?? GRID_COLS[2], GAP_CLASS[props.gap] ?? "gap-4")}
      >
        {renderNode(props.children)}
      </div>
    );
  },
});

export const GenCard = defineComponent({
  name: "Card",
  group: "Layout",
  description: "Framed surface card with optional title, description, body children, and footer.",
  props: s.object({
    children: s.array(s.node()).optional(),
    title: s.string().optional(),
    description: s.string().optional(),
    footer: s.array(s.node()).optional(),
  }),
  component: ({ props, renderNode }) => (
    <Card class="min-w-0">
      <CardContent class="flex flex-col gap-4">
        <Show when={props.title || props.description}>
          <div class="flex flex-col gap-1">
            <Show when={props.title}>
              <h3 class="text-ui-lg font-semibold tracking-tight text-foreground">{props.title}</h3>
            </Show>
            <Show when={props.description}>
              <p class="text-ui-sm text-muted-foreground">{props.description}</p>
            </Show>
          </div>
        </Show>
        <Show when={props.children?.length}>
          <div class="flex min-w-0 flex-col gap-3">{renderNode(props.children)}</div>
        </Show>
        <Show when={props.footer?.length}>
          <div class="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
            {renderNode(props.footer)}
          </div>
        </Show>
      </CardContent>
    </Card>
  ),
});

export const GenSeparator = defineComponent({
  name: "Separator",
  group: "Layout",
  description: "Horizontal hairline divider, optionally carrying a short centered label.",
  props: s.object({
    label: s.string().optional(),
  }),
  component: ({ props }) => (
    <Show when={props.label} fallback={<Separator />}>
      <div class="flex items-center gap-3 text-ui-xs text-muted-foreground">
        <Separator class="flex-1" />
        <span>{props.label}</span>
        <Separator class="flex-1" />
      </div>
    </Show>
  ),
});

export const GenTabItem = defineComponent({
  name: "TabItem",
  group: "Layout",
  description: "One tab entry inside a Tabs component.",
  props: s.object({
    value: s.string(),
    label: s.string(),
    children: s.array(s.node()),
  }),
  component: ({ props, renderNode }) => <>{renderNode(props.children)}</>,
});

export const GenTabs = defineComponent({
  name: "Tabs",
  group: "Layout",
  description: "Switches between multiple TabItem views in place.",
  props: s.object({
    items: s.array(GenTabItem.ref),
    defaultValue: s.string().optional(),
  }),
  component: ({ props, renderNode }) => {
    const tabItems = createMemo(() =>
      props.items.filter((n): n is ElementNode => isElementNode(n) && n.type === "TabItem"),
    );
    const initial = () => props.defaultValue ?? String(tabItems()[0]?.props.value ?? "");
    return (
      <Show when={tabItems().length > 0}>
        <Tabs defaultValue={initial()} class="min-w-0">
          <TabsList size="sm">
            <For each={tabItems()}>
              {(item) => <TabsTab value={String(item.props.value)}>{String(item.props.label)}</TabsTab>}
            </For>
          </TabsList>
          <For each={tabItems()}>
            {(item) => (
              <TabsPanel value={String(item.props.value)} class="flex flex-col gap-3">
                {renderNode(item.props.children)}
              </TabsPanel>
            )}
          </For>
        </Tabs>
      </Show>
    );
  },
});

export const GenAccordionEntry = defineComponent({
  name: "AccordionEntry",
  group: "Layout",
  description: "One collapsible section inside an Accordion.",
  props: s.object({
    value: s.string(),
    title: s.string(),
    children: s.array(s.node()),
  }),
  component: ({ props, renderNode }) => <>{renderNode(props.children)}</>,
});

export const GenAccordion = defineComponent({
  name: "Accordion",
  group: "Layout",
  description: "Expandable list of AccordionEntry sections.",
  props: s.object({
    items: s.array(GenAccordionEntry.ref),
  }),
  component: ({ props, renderNode }) => {
    const entries = createMemo(() =>
      props.items.filter((n): n is ElementNode => isElementNode(n) && n.type === "AccordionEntry"),
    );
    return (
      <Show when={entries().length > 0}>
        <Accordion defaultValue={[String(entries()[0]!.props.value)]}>
          <For each={entries()}>
            {(entry) => (
              <AccordionItem value={String(entry.props.value)}>
                <AccordionTrigger>{String(entry.props.title)}</AccordionTrigger>
                <AccordionPanel class="flex flex-col gap-2.5">
                  {renderNode(entry.props.children)}
                </AccordionPanel>
              </AccordionItem>
            )}
          </For>
        </Accordion>
      </Show>
    );
  },
});

/* ── Typography & Display ────────────────────────────────────────────────── */

export const GenHeading = defineComponent({
  name: "Heading",
  group: "Display",
  description: "Section title or subtitle.",
  props: s.object({
    text: s.string(),
    level: s.number("Heading level 1–4").default(2),
    subtitle: s.string().optional(),
  }),
  component: ({ props }) => {
    const cls = () =>
      props.level <= 1
        ? "text-2xl font-semibold tracking-tight text-foreground"
        : props.level === 2
          ? "text-lg font-semibold tracking-tight text-foreground"
          : "text-ui-lg font-semibold text-foreground";
    return (
      <div class="flex flex-col gap-0.5">
        <div role="heading" aria-level={Math.min(4, Math.max(1, Math.round(props.level || 2)))} class={cls()}>
          {props.text}
        </div>
        <Show when={props.subtitle}>
          <p class="text-ui-sm text-muted-foreground">{props.subtitle}</p>
        </Show>
      </div>
    );
  },
});

export const GenText = defineComponent({
  name: "Text",
  group: "Display",
  description: "Paragraph or caption text.",
  props: s.object({
    text: s.string(),
    tone: s.enum(["default", "muted", "success", "warning", "destructive"]).default("default"),
    size: s.enum(["xs", "sm", "default"]).default("default"),
  }),
  component: ({ props }) => {
    const toneClass =
      props.tone === "muted"
        ? "text-muted-foreground"
        : props.tone === "success"
          ? "text-success-text"
          : props.tone === "warning"
            ? "text-warning-text"
            : props.tone === "destructive"
              ? "text-destructive-text"
              : "text-foreground";
    const sizeClass = props.size === "xs" ? "text-ui-xs" : props.size === "sm" ? "text-ui-sm" : "text-ui";
    return <p class={cn("leading-relaxed text-pretty", toneClass, sizeClass)}>{props.text}</p>;
  },
});

export const GenBadge = defineComponent({
  name: "Badge",
  group: "Display",
  description: "Compact status or category pill.",
  props: s.object({
    label: s.string(),
    variant: s.enum(["chip", "primary", "outline", "info", "success", "warning", "destructive", "success-soft", "warning-soft", "destructive-soft"]).default("chip"),
  }),
  component: ({ props }) => <Badge variant={props.variant}>{props.label}</Badge>,
});

export const GenMetric = defineComponent({
  name: "Metric",
  group: "Display",
  description: "KPI stat card with value, optional delta badge, trend tone, and mini sparkline.",
  props: s.object({
    label: s.string(),
    value: s.string(),
    change: s.string().optional(),
    trend: s.enum(["up", "down", "neutral"]).optional(),
    sparkline: s.array(s.number()).optional(),
  }),
  component: ({ props }) => {
    const badgeVariant = () =>
      props.trend === "up" ? "success-soft" : props.trend === "down" ? "destructive-soft" : "chip";
    return (
      <Card class="min-w-0">
        <CardContent class="flex flex-col gap-2.5">
          <div class="flex items-center justify-between gap-2">
            <span class="truncate text-ui-sm font-medium text-muted-foreground">{props.label}</span>
            <Show when={props.change}>
              <Badge variant={badgeVariant()} size="sm">
                {props.change}
              </Badge>
            </Show>
          </div>
          <div class="flex items-end justify-between gap-3">
            <span class="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
              {props.value}
            </span>
            <Show when={props.sparkline && props.sparkline.length > 1}>
              <div class="w-24 shrink-0">
                <Sparkline data={props.sparkline!} height={28} aria-label={`${props.label} trend`} />
              </div>
            </Show>
          </div>
        </CardContent>
      </Card>
    );
  },
});

export const GenCallout = defineComponent({
  name: "Callout",
  group: "Display",
  description: "Highlighted notice, warning, error, or success banner.",
  props: s.object({
    title: s.string(),
    description: s.string().optional(),
    variant: s.enum(["default", "info", "success", "warning", "destructive"]).default("info"),
  }),
  component: ({ props }) => (
    <Alert variant={props.variant}>
      <AlertIcon />
      <AlertContent>
        <AlertTitle>{props.title}</AlertTitle>
        <Show when={props.description}>
          <AlertDescription>{props.description}</AlertDescription>
        </Show>
      </AlertContent>
    </Alert>
  ),
});

export const GenProgress = defineComponent({
  name: "Progress",
  group: "Display",
  description: "Labelled progress bar showing completion toward a target.",
  props: s.object({
    label: s.string(),
    value: s.number(),
    max: s.number().default(100),
  }),
  component: ({ props }) => (
    <Progress value={props.value} max={props.max}>
      <div class="flex items-center justify-between gap-2">
        <ProgressLabel>{props.label}</ProgressLabel>
        <ProgressValue />
      </div>
    </Progress>
  ),
});

export const GenCodeBlock = defineComponent({
  name: "CodeBlock",
  group: "Display",
  description: "Syntax-highlighted code snippet with copy button.",
  props: s.object({
    code: s.string(),
    language: s.string().default("ts"),
    title: s.string().optional(),
  }),
  component: ({ props }) => (
    <CodeBlock code={props.code} language={props.language} title={props.title} />
  ),
});

export const GenEmptyState = defineComponent({
  name: "EmptyState",
  group: "Display",
  description: "Centered placeholder for empty results or missing data.",
  props: s.object({
    title: s.string(),
    description: s.string().optional(),
    actions: s.array(s.node()).optional(),
  }),
  component: ({ props, renderNode }) => (
    <EmptyState variant="outline">
      <EmptyStateTitle>{props.title}</EmptyStateTitle>
      <Show when={props.description}>
        <EmptyStateDescription>{props.description}</EmptyStateDescription>
      </Show>
      <Show when={props.actions?.length}>
        <EmptyStateActions>{renderNode(props.actions)}</EmptyStateActions>
      </Show>
    </EmptyState>
  ),
});

/* ── Data & Charts ───────────────────────────────────────────────────────── */

export const GenTable = defineComponent({
  name: "Table",
  group: "Data & Charts",
  description: "Structured table with column headers and rows of string or number cells.",
  props: s.object({
    columns: s.array(s.string()),
    rows: s.array(s.array(s.union([s.string(), s.number(), s.boolean()]))),
    caption: s.string().optional(),
  }),
  component: ({ props }) => (
    <SimpleTable variant="surface" size="sm">
      <Show when={props.caption}>
        <SimpleTableCaption>{props.caption}</SimpleTableCaption>
      </Show>
      <SimpleTableHeader>
        <SimpleTableRow>
          <For each={props.columns}>
            {(col) => <SimpleTableHead>{col}</SimpleTableHead>}
          </For>
        </SimpleTableRow>
      </SimpleTableHeader>
      <SimpleTableBody>
        <For each={props.rows}>
          {(row) => (
            <SimpleTableRow>
              <For each={props.columns}>
                {(_, idx) => (
                  <SimpleTableCell class="tabular-nums">
                    {row[idx()] === undefined ? "—" : String(row[idx()])}
                  </SimpleTableCell>
                )}
              </For>
            </SimpleTableRow>
          )}
        </For>
      </SimpleTableBody>
    </SimpleTable>
  ),
});

export const GenSeries = defineComponent({
  name: "Series",
  group: "Data & Charts",
  description: "One named numeric series passed into BarChart, LineChart, or AreaChart.",
  props: s.object({
    label: s.string(),
    values: s.array(s.number()),
    color: s.string("Semantic token: chart-1..chart-8, primary, success, warning, destructive").optional(),
  }),
  component: () => null,
});

const BAND_CHART_OPTIONS = {
  xKind: "band" as const,
  defaultMargin: { top: 16, right: 16, bottom: 32, left: 44 },
  domainMode: "include-zero" as const,
};

export const GenBarChart = defineComponent({
  name: "BarChart",
  group: "Data & Charts",
  description: "Compares values across category labels using one or more Series.",
  props: s.object({
    labels: s.array(s.string()),
    series: s.array(GenSeries.ref),
    title: s.string().optional(),
    stacked: s.boolean().default(false),
    height: s.number().default(240),
  }),
  component: ({ props }) => {
    const seriesList = createMemo(() => extractSeries(props.series));
    const rows = createMemo(() => buildChartRows(props.labels, seriesList()));
    return (
      <Show when={rows().length > 0 && seriesList().length > 0}>
        <div class="flex min-w-0 flex-col gap-2">
          <Show when={props.title}>
            <div class="text-ui-sm font-medium text-foreground">{props.title}</div>
          </Show>
          <CartesianChart
            data={rows()}
            xDataKey="name"
            stacked={props.stacked}
            height={props.height}
            options={BAND_CHART_OPTIONS}
            aria-label={props.title ?? "Bar chart"}
          >
            <ChartGrid />
            <For each={seriesList()}>
              {(sr, idx) => (
                <Bar
                  dataKey={`s${idx()}`}
                  label={sr.label}
                  fill={seriesColorToken(sr.color, idx())}
                />
              )}
            </For>
            <XAxis />
            <YAxis />
            <ChartTooltip />
            <Show when={seriesList().length > 1}>
              <ChartLegend />
            </Show>
          </CartesianChart>
        </div>
      </Show>
    );
  },
});

export const GenLineChart = defineComponent({
  name: "LineChart",
  group: "Data & Charts",
  description: "Plots trends across labels with one or more Series lines.",
  props: s.object({
    labels: s.array(s.string()),
    series: s.array(GenSeries.ref),
    title: s.string().optional(),
    height: s.number().default(240),
  }),
  component: ({ props }) => {
    const seriesList = createMemo(() => extractSeries(props.series));
    const rows = createMemo(() => buildChartRows(props.labels, seriesList()));
    return (
      <Show when={rows().length > 0 && seriesList().length > 0}>
        <div class="flex min-w-0 flex-col gap-2">
          <Show when={props.title}>
            <div class="text-ui-sm font-medium text-foreground">{props.title}</div>
          </Show>
          <CartesianChart
            data={rows()}
            xDataKey="name"
            height={props.height}
            options={{ ...BAND_CHART_OPTIONS, domainMode: "floating" }}
            aria-label={props.title ?? "Line chart"}
          >
            <ChartGrid />
            <For each={seriesList()}>
              {(sr, idx) => (
                <Line
                  dataKey={`s${idx()}`}
                  label={sr.label}
                  stroke={seriesColorToken(sr.color, idx())}
                />
              )}
            </For>
            <XAxis />
            <YAxis />
            <ChartTooltip />
            <Show when={seriesList().length > 1}>
              <ChartLegend />
            </Show>
          </CartesianChart>
        </div>
      </Show>
    );
  },
});

export const GenAreaChart = defineComponent({
  name: "AreaChart",
  group: "Data & Charts",
  description: "Plots filled area series across labels, optionally stacked.",
  props: s.object({
    labels: s.array(s.string()),
    series: s.array(GenSeries.ref),
    title: s.string().optional(),
    stacked: s.boolean().default(false),
    height: s.number().default(240),
  }),
  component: ({ props }) => {
    const seriesList = createMemo(() => extractSeries(props.series));
    const rows = createMemo(() => buildChartRows(props.labels, seriesList()));
    return (
      <Show when={rows().length > 0 && seriesList().length > 0}>
        <div class="flex min-w-0 flex-col gap-2">
          <Show when={props.title}>
            <div class="text-ui-sm font-medium text-foreground">{props.title}</div>
          </Show>
          <CartesianChart
            data={rows()}
            xDataKey="name"
            stacked={props.stacked}
            height={props.height}
            options={BAND_CHART_OPTIONS}
            aria-label={props.title ?? "Area chart"}
          >
            <ChartGrid />
            <For each={seriesList()}>
              {(sr, idx) => (
                <Area
                  dataKey={`s${idx()}`}
                  label={sr.label}
                  stroke={seriesColorToken(sr.color, idx())}
                />
              )}
            </For>
            <XAxis />
            <YAxis />
            <ChartTooltip />
            <Show when={seriesList().length > 1}>
              <ChartLegend />
            </Show>
          </CartesianChart>
        </div>
      </Show>
    );
  },
});

export const GenPieChart = defineComponent({
  name: "PieChart",
  group: "Data & Charts",
  description: "Donut/pie breakdown from `{ name, value }` items.",
  props: s.object({
    items: s.array(s.object({ name: s.string(), value: s.number() })),
    title: s.string().optional(),
    centerLabel: s.string().optional(),
    height: s.number().default(220),
  }),
  component: ({ props }) => (
    <Show when={props.items.length > 0}>
      <div class="flex min-w-0 flex-col gap-2">
        <Show when={props.title}>
          <div class="text-ui-sm font-medium text-foreground">{props.title}</div>
        </Show>
        <PieChart
          data={props.items as Row[]}
          centerCaption={props.centerLabel}
          height={props.height}
          aria-label={props.title ?? "Pie chart"}
        />
      </div>
    </Show>
  ),
});

export const GenGauge = defineComponent({
  name: "Gauge",
  group: "Data & Charts",
  description: "Dial meter showing a single value within a min–max range.",
  props: s.object({
    value: s.number(),
    label: s.string().optional(),
    min: s.number().default(0),
    max: s.number().default(100),
  }),
  component: ({ props }) => (
    <Gauge value={props.value} min={props.min} max={props.max} label={props.label} aria-label={props.label ?? "Gauge"} />
  ),
});

/* ── Interactive Actions & Forms ─────────────────────────────────────────── */

export const GenButton = defineComponent({
  name: "Button",
  group: "Interactive",
  description: "Action button that emits a structured host action when clicked.",
  props: s.object({
    label: s.string(),
    action: s.string("Action name sent to host onAction, e.g. 'approve' or 'export:csv'"),
    variant: s.enum(["default", "secondary", "outline", "ghost", "destructive"]).default("default"),
    payload: s.record(s.any()).optional(),
  }),
  component: ({ props, sendAction }) => (
    <Button
      variant={props.variant}
      size="sm"
      onClick={() => sendAction({ type: props.action, label: props.label, payload: props.payload })}
    >
      {props.label}
    </Button>
  ),
});

export const GenForm = defineComponent({
  name: "Form",
  group: "Interactive",
  description: "Interactive form collecting child fields and emitting a submit action with their values.",
  props: s.object({
    id: s.string(),
    children: s.array(s.node()),
    submitLabel: s.string().default("Submit"),
    action: s.string().default("form:submit"),
  }),
  component: ({ props, renderNode, sendAction, formValues }) => (
    <form
      data-slot="genui-form"
      class="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        sendAction({
          type: props.action,
          label: props.submitLabel,
          payload: { formId: props.id, values: { ...formValues() } },
        });
      }}
    >
      <div class="flex flex-col gap-3">{renderNode(props.children)}</div>
      <div class="flex justify-end">
        <Button type="submit" size="sm">
          {props.submitLabel}
        </Button>
      </div>
    </form>
  ),
});

export const GenTextField = defineComponent({
  name: "TextField",
  group: "Interactive",
  description: "Single-line text input inside a Form.",
  props: s.object({
    name: s.string(),
    label: s.string(),
    placeholder: s.string().optional(),
    defaultValue: s.string().optional(),
    required: s.boolean().default(false),
  }),
  component: ({ props, formValues, setFormValue }) => {
    const val = () => {
      const current = formValues()[props.name];
      return typeof current === "string" ? current : (props.defaultValue ?? "");
    };
    return (
      <Field required={props.required}>
        <FieldLabel>{props.label}</FieldLabel>
        <Input
          name={props.name}
          placeholder={props.placeholder}
          required={props.required}
          value={val()}
          onInput={(e) => setFormValue(props.name, e.currentTarget.value)}
        />
      </Field>
    );
  },
});

export const GenSelectField = defineComponent({
  name: "SelectField",
  group: "Interactive",
  description: "Dropdown select input inside a Form.",
  props: s.object({
    name: s.string(),
    label: s.string(),
    options: s.array(s.string()),
    defaultValue: s.string().optional(),
  }),
  component: ({ props, formValues, setFormValue }) => {
    const val = () => {
      const current = formValues()[props.name];
      return typeof current === "string" ? current : (props.defaultValue ?? props.options[0] ?? "");
    };
    return (
      <Field>
        <FieldLabel>{props.label}</FieldLabel>
        <NativeSelect
          name={props.name}
          value={val()}
          onChange={(e) => setFormValue(props.name, e.currentTarget.value)}
        >
          <For each={props.options}>
            {(opt) => <NativeSelectOption value={opt}>{opt}</NativeSelectOption>}
          </For>
        </NativeSelect>
      </Field>
    );
  },
});

export const GenSwitchField = defineComponent({
  name: "SwitchField",
  group: "Interactive",
  description: "Boolean toggle switch inside a Form.",
  props: s.object({
    name: s.string(),
    label: s.string(),
    description: s.string().optional(),
    defaultChecked: s.boolean().default(false),
  }),
  component: ({ props, formValues, setFormValue }) => {
    const checked = () => {
      const current = formValues()[props.name];
      return typeof current === "boolean" ? current : props.defaultChecked;
    };
    return (
      <Field>
        <div class="flex items-center justify-between gap-3">
          <div class="flex flex-col gap-0.5">
            <FieldLabel>{props.label}</FieldLabel>
            <Show when={props.description}>
              <FieldDescription>{props.description}</FieldDescription>
            </Show>
          </div>
          <Switch checked={checked()} onChange={(next) => setFormValue(props.name, next)} />
        </div>
      </Field>
    );
  },
});

/* ── Prebuilt AshlarUI Library ───────────────────────────────────────────── */

const DEFAULT_EXAMPLE = `root = Stack([header, kpis, chartCard])
header = Heading("Q1 Revenue Overview", 2, "Live snapshot generated in OpenUI Lang")
kpis = Grid([mrr, nrr], 2)
mrr = Metric("Monthly Recurring Revenue", "$48,200", "+14.2%", "up", [34, 37, 39, 43, 46, 48.2])
nrr = Metric("Net Retention", "118%", "+3.1%", "up", [112, 113, 115, 116, 117, 118])
chartCard = Card([revChart], "Monthly Revenue", "Jan–Jun 2026", [exportBtn])
revChart = BarChart(["Jan", "Feb", "Mar", "Apr", "May", "Jun"], [revSeries])
revSeries = Series("Revenue", [34000, 37500, 39200, 43100, 46000, 48200])
exportBtn = Button("Export CSV", "export:csv", "outline")`;

/**
 * Curated AshlarUI Generative UI library (28 components across Layout, Display, Data & Charts,
 * and Interactive Forms). Extend with `.extend([...])` to add your own domain components.
 */
export const ashlarLibrary = createLibrary({
  root: "Stack",
  preamble:
    "You generate live AshlarUI interfaces using OpenUI Lang — a compact, line-oriented declarative UI language.",
  examples: [DEFAULT_EXAMPLE],
  components: [
    GenStack,
    GenGrid,
    GenCard,
    GenSeparator,
    GenTabItem,
    GenTabs,
    GenAccordionEntry,
    GenAccordion,
    GenHeading,
    GenText,
    GenBadge,
    GenMetric,
    GenCallout,
    GenProgress,
    GenCodeBlock,
    GenEmptyState,
    GenTable,
    GenSeries,
    GenBarChart,
    GenLineChart,
    GenAreaChart,
    GenPieChart,
    GenGauge,
    GenButton,
    GenForm,
    GenTextField,
    GenSelectField,
    GenSwitchField,
  ],
});
