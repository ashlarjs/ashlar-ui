import { createSignal, For, onCleanup, Show } from "solid-js";
import { ashlarLibrary, GenUIRenderer, type GenUIAction } from "@ashlar-ui/genui";
import { Badge } from "@ashlar-ui/ui/components/badge";
import { Button } from "@ashlar-ui/ui/components/button";
import { CodeBlock } from "@ashlar-ui/ui/components/code-block";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";

const PRESETS = [
  {
    id: "revenue",
    label: "Dashboard",
    code: `root = Stack([header, kpis, chartCard])
header = Heading("Q1 Revenue Overview", 2, "Streamed in OpenUI Lang · interactive AshlarUI components")
kpis = Grid([mrr, nrr, arpa], 3)
mrr = Metric("Monthly Recurring Revenue", "$48,200", "+14.2%", "up", [34, 37, 39, 43, 46, 48.2])
nrr = Metric("Net Retention", "118%", "+3.1%", "up", [112, 113, 115, 116, 117, 118])
arpa = Metric("Avg Revenue / Account", "$640", "+4.8%", "up", [590, 602, 610, 622, 631, 640])
chartCard = Card([revChart], "Monthly Revenue vs Target", "Jan–Jun 2026", [drillBtn, exportBtn])
revChart = BarChart(["Jan", "Feb", "Mar", "Apr", "May", "Jun"], [actual, target])
actual = Series("Actual", [34000, 37500, 39200, 43100, 46000, 48200], "chart-1")
target = Series("Target", [32000, 35000, 38000, 41000, 44000, 47000], "chart-4")
drillBtn = Button("Drill into Enterprise", "navigate:segment", "secondary", { segment: "enterprise" })
exportBtn = Button("Export CSV", "export:csv", "outline", { range: "2026-H1" })`,
  },
  {
    id: "incident",
    label: "Incident",
    code: `root = Stack([alert, tabs])
alert = Callout("Elevated p99 latency in eu-west-1", "Checkout API p99 crossed 420ms at 14:12 UTC. Auto-scaling added 4 replicas.", "warning")
tabs = Tabs([summaryTab, servicesTab], "summary")
summaryTab = TabItem("summary", "Health", [healthGrid, rollout])
healthGrid = Grid([errorRate, cpuGauge], 2)
errorRate = Metric("5xx Error Rate", "0.42%", "+0.31%", "down", [0.08, 0.09, 0.11, 0.24, 0.58, 0.42])
cpuGauge = Gauge(74, "Cluster CPU %", 0, 100)
rollout = Progress("Canary rollback progress", 68, 100)
servicesTab = TabItem("services", "Affected Services", [svcTable, actions])
svcTable = Table(["Service", "Region", "p99", "Status"], [["checkout-api", "eu-west-1", "428ms", "Degraded"], ["payments-worker", "eu-west-1", "112ms", "Healthy"], ["edge-proxy", "global", "24ms", "Healthy"]])
actions = Stack([rollbackBtn, ackBtn], "horizontal", "sm")
rollbackBtn = Button("Complete Rollback", "incident:rollback", "destructive", { deploy: "v2.41.3" })
ackBtn = Button("Acknowledge", "incident:ack", "outline", { id: "INC-409" })`,
  },
  {
    id: "form",
    label: "Form",
    code: `root = Card([header, deployForm], "Create Preview Environment", "Configure an ephemeral branch deployment")
header = Callout("Zero-downtime spin-up", "Changes are isolated per pull request and torn down automatically on merge.", "info")
deployForm = Form("preview-env", [branchField, regionField, seedField], "Launch Preview", "preview:launch")
branchField = TextField("branch", "Git branch", "feat/generative-ui", "feat/generative-ui", true)
regionField = SelectField("region", "Edge region", ["iad1 (US East)", "fra1 (Frankfurt)", "hnd1 (Tokyo)"], "hnd1 (Tokyo)")
seedField = SwitchField("seed", "Seed sample dataset", "Populate demo accounts and metrics on boot", true)`,
  },
] as const;

export default function GenerativeUIDemo() {
  const [presetId, setPresetId] = createSignal<string>(PRESETS[0].id);
  const [source, setSource] = createSignal<string>(PRESETS[0].code);
  const [streamed, setStreamed] = createSignal<string>(PRESETS[0].code);
  const [streaming, setStreaming] = createSignal(false);
  const [view, setView] = createSignal<"live" | "source" | "prompt">("live");
  const [actions, setActions] = createSignal<GenUIAction[]>([]);

  let timer: ReturnType<typeof setInterval> | undefined;
  const stopStream = () => {
    if (timer) {
      clearInterval(timer);
      timer = undefined;
    }
    setStreaming(false);
  };
  onCleanup(() => {
    if (timer) {
      clearInterval(timer);
      timer = undefined;
    }
  });

  function startStream(code = source()) {
    stopStream();
    setStreamed("");
    setStreaming(true);
    setView("live");
    let cursor = 0;
    timer = setInterval(() => {
      cursor = Math.min(code.length, cursor + 18);
      setStreamed(code.slice(0, cursor));
      if (cursor >= code.length) stopStream();
    }, 28);
  }

  function pickPreset(id: string) {
    const found = PRESETS.find((p) => p.id === id) ?? PRESETS[0];
    setPresetId(found.id);
    setSource(found.code);
    startStream(found.code);
  }

  return (
    <div class="flex w-full max-w-4xl flex-col gap-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl
          ariaLabel="Preset"
          size="sm"
          value={presetId()}
          onChange={pickPreset}
          options={PRESETS.map((p) => ({ value: p.id, label: p.label }))}
        />
        <div class="flex items-center gap-2">
          <SegmentedControl
            ariaLabel="Inspector view"
            size="sm"
            value={view()}
            onChange={(v) => setView(v as "live" | "source" | "prompt")}
            options={[
              { value: "live", label: "Preview" },
              { value: "source", label: "OpenUI" },
              { value: "prompt", label: "Prompt" },
            ]}
          />
          <Button
            size="sm"
            variant="outline"
            onClick={() => (streaming() ? (stopStream(), setStreamed(source())) : startStream())}
          >
            {streaming() ? "Finish" : "Replay stream"}
          </Button>
        </div>
      </div>

      <Show when={view() === "live"}>
        <div class="rounded-2xl border border-border bg-background p-5">
          <GenUIRenderer
            library={ashlarLibrary}
            response={streamed()}
            isStreaming={streaming()}
            onAction={(a) => setActions((prev) => [a, ...prev].slice(0, 4))}
          />
        </div>
      </Show>

      <Show when={view() === "source"}>
        <div class="flex flex-col gap-2">
          <textarea
            aria-label="Edit OpenUI Lang source"
            value={source()}
            onInput={(e) => {
              stopStream();
              setSource(e.currentTarget.value);
              setStreamed(e.currentTarget.value);
            }}
            rows={12}
            spellcheck={false}
            class="w-full rounded-xl border border-border bg-card p-4 font-mono text-ui-sm leading-relaxed text-foreground outline-none focus-key:focus-border"
          />
          <div class="flex justify-end">
            <Button size="sm" onClick={() => setView("live")}>
              Apply & View
            </Button>
          </div>
        </div>
      </Show>

      <Show when={view() === "prompt"}>
        <CodeBlock
          title="ashlarLibrary.prompt()"
          language="markdown"
          code={ashlarLibrary.prompt()}
          maxHeight={360}
        />
      </Show>

      <Show when={actions().length > 0}>
        <div class="flex flex-col gap-1.5 rounded-xl border border-border bg-secondary/40 px-3.5 py-2.5">
          <div class="flex items-center justify-between">
            <span class="text-ui-xs font-medium text-muted-foreground">Host onAction log</span>
            <button
              type="button"
              onClick={() => setActions([])}
              class="text-ui-xs text-muted-foreground hover:text-foreground"
            >
              Clear
            </button>
          </div>
          <For each={actions()}>
            {(a) => (
              <div class="flex flex-wrap items-center gap-2 font-mono text-ui-xs text-foreground">
                <Badge variant="info" size="sm">
                  {a.type}
                </Badge>
                <span class="text-muted-foreground">{JSON.stringify(a.payload ?? {})}</span>
              </div>
            )}
          </For>
        </div>
      </Show>
    </div>
  );
}
