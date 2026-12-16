import { createSignal, onCleanup, onSettled, Show } from "solid-js";
import { ashlarLibrary, GenUIRenderer, type GenUIAction } from "@ashlar-ui/genui";
import { Badge } from "@ashlar-ui/ui/components/badge";
import { Button } from "@ashlar-ui/ui/components/button";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
import { ArrowRightIcon, SparklesIcon } from "@ashlar-ui/ui/icons";
import { reducedMotion } from "@ashlar-ui/ui/lib/motion";
import { useLocalize } from "@/lib/i18n";

const SCENES = [
  {
    id: "revenue",
    label: "Revenue",
    prompt: "Show Q1 revenue vs target with export action",
    code: `root = Stack([kpis, chart, actions])
kpis = Grid([mrr, nrr], 2)
mrr = Metric("Monthly Recurring", "$48,200", "+14.2%", "up", [34, 37, 39, 43, 46, 48.2])
nrr = Metric("Net Retention", "118%", "+3.1%", "up", [112, 113, 115, 116, 117, 118])
chart = BarChart(["Jan", "Feb", "Mar", "Apr", "May", "Jun"], [actual, target])
actual = Series("Actual", [34000, 37500, 39200, 43100, 46000, 48200], "chart-1")
target = Series("Target", [32000, 35000, 38000, 41000, 44000, 47000], "chart-4")
actions = Stack([drill, exportBtn], "horizontal", "sm")
drill = Button("Drill Enterprise", "segment:enterprise", "secondary")
exportBtn = Button("Export CSV", "export:csv", "outline")`,
  },
  {
    id: "ops",
    label: "Live Ops",
    prompt: "Check eu-west-1 latency and cluster load",
    code: `root = Stack([alert, grid, prog])
alert = Callout("eu-west-1 auto-scaled cleanly", "4 replicas joined at 18:10 UTC; p99 dropped 88ms.", "info")
grid = Grid([p99, cpu], 2)
p99 = Metric("Checkout p99", "218ms", "-88ms", "up", [410, 380, 340, 290, 245, 218])
cpu = Gauge(58, "Cluster CPU %", 0, 100)
prog = Progress("Canary rollout", 82, 100)`,
  },
  {
    id: "deploy",
    label: "Action Form",
    prompt: "Configure a branch preview deployment",
    code: `root = Card([frm], "Launch Preview", "Isolated branch environment")
frm = Form("preview", [branch, region, seed], "Deploy Preview", "preview:deploy")
branch = TextField("branch", "Branch", "feat/dark-horizon", "feat/dark-horizon", true)
region = SelectField("region", "Region", ["hnd1 (Tokyo)", "iad1 (US East)", "fra1 (Frankfurt)"], "hnd1 (Tokyo)")
seed = SwitchField("seed", "Seed sample dataset", "Populate demo metrics on boot", true)`,
  },
] as const;

/**
 * Interactive landing showcase of `@ashlar-ui/genui`: streams OpenUI Lang token-by-token on the
 * left and renders real, interactive AshlarUI components live on the right.
 */
export default function LandingGenUIShowcase() {
  const withBase = useLocalize();
  const [sceneId, setSceneId] = createSignal<string>(SCENES[0].id);
  const [streamed, setStreamed] = createSignal<string>(SCENES[0].code);
  const [streaming, setStreaming] = createSignal(false);
  const [lastAction, setLastAction] = createSignal<GenUIAction | null>(null);
  let rootEl!: HTMLDivElement;
  let timer: ReturnType<typeof setInterval> | undefined;
  let autoPlayed = false;

  const scene = () => SCENES.find((s) => s.id === sceneId()) ?? SCENES[0];

  const stop = () => {
    if (timer) {
      clearInterval(timer);
      timer = undefined;
    }
    setStreaming(false);
  };
  onCleanup(stop);

  function replay(code = scene().code) {
    stop();
    setLastAction(null);
    if (reducedMotion()) {
      setStreamed(code);
      return;
    }
    setStreamed("");
    setStreaming(true);
    let cursor = 0;
    timer = setInterval(() => {
      cursor = Math.min(code.length, cursor + 16);
      setStreamed(code.slice(0, cursor));
      if (cursor >= code.length) stop();
    }, 24);
  }

  function pick(id: string) {
    const next = SCENES.find((s) => s.id === id) ?? SCENES[0];
    setSceneId(next.id);
    replay(next.code);
  }

  // Trigger a live stream once when the visitor scrolls this showcase into view.
  onSettled(() => {
    if (reducedMotion() || typeof IntersectionObserver === "undefined" || !rootEl) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!autoPlayed && entries.some((e) => e.isIntersecting)) {
          autoPlayed = true;
          replay(scene().code);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(rootEl);
    return () => io.disconnect();
  });

  return (
    <div
      ref={rootEl}
      class="relative overflow-hidden rounded-2xl bg-card shadow-[inset_0_0_0_1px_var(--border)]"
    >

      {/* Top studio bar */}
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 px-5 py-3.5 sm:px-6">
        <div class="flex items-center gap-2.5">
          <span class="grid size-7 place-items-center rounded-full bg-primary-subtle text-primary-text">
            <SparklesIcon class="size-3.5" />
          </span>
          <div class="flex items-center gap-2">
            <span class="text-ui font-semibold text-foreground">OpenUI Lang · Live Stream</span>
            <Badge size="sm" live={streaming()} variant={streaming() ? "info" : "chip"}>
              {streaming() ? "Streaming" : "Ready"}
            </Badge>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <SegmentedControl
            size="sm"
            ariaLabel="Generative UI scene"
            value={sceneId()}
            onChange={pick}
            options={SCENES.map((s) => ({ value: s.id, label: s.label }))}
          />
          <Button
            size="sm"
            variant="outline"
            onClick={() => (streaming() ? (stop(), setStreamed(scene().code)) : replay())}
          >
            {streaming() ? "Finish" : "Replay"}
          </Button>
          <a
            href={withBase("/docs/generative-ui")}
            class="inline-flex h-8 items-center gap-1 rounded-full px-3 text-ui-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            Docs <ArrowRightIcon class="size-3" />
          </a>
        </div>
      </div>

      {/* Split studio: OpenUI Lang stream (left) -> live AshlarUI output (right) */}
      <div class="grid lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
        <div class="flex flex-col border-b border-border/80 bg-shell/75 p-5 lg:border-e lg:border-b-0 sm:p-6">
          <div class="mb-3 flex items-center justify-between text-ui-xs text-muted-foreground">
            <span class="font-mono uppercase tracking-[0.14em]">Prompt → OpenUI Lang</span>
            <span class="font-mono tabular-nums">
              {streamed().length}/{scene().code.length} chars
            </span>
          </div>
          <div class="mb-3 rounded-xl bg-card/85 px-3.5 py-2 text-ui-sm text-foreground shadow-[inset_0_0_0_1px_var(--border)]">
            “{scene().prompt}”
          </div>
          <pre class="min-h-[15rem] flex-1 overflow-x-auto rounded-xl bg-background/85 p-4 font-mono text-ui-xs leading-relaxed break-words whitespace-pre-wrap text-foreground/90 shadow-[inset_0_0_0_1px_var(--border)]">
            <code>
              {streamed()}
              <Show when={streaming()}>
                <span class="ms-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-primary align-middle motion-reduce:animate-none" />
              </Show>
            </code>
          </pre>
        </div>

        <div class="flex flex-col justify-between gap-4 p-5 sm:p-6">
          <GenUIRenderer
            library={ashlarLibrary}
            response={streamed()}
            isStreaming={streaming()}
            onAction={(a) => setLastAction(a)}
          />
          <Show when={lastAction()}>
            {(act) => (
              <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-primary-subtle/70 px-3.5 py-2 text-ui-xs text-foreground shadow-[inset_0_0_0_1px_var(--primary-border)]">
                <span class="flex items-center gap-2 font-mono">
                  <Badge size="sm" variant="info">
                    onAction
                  </Badge>
                  <span>{act().type}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setLastAction(null)}
                  class="text-muted-foreground hover:text-foreground"
                >
                  Dismiss
                </button>
              </div>
            )}
          </Show>
        </div>
      </div>
    </div>
  );
}
