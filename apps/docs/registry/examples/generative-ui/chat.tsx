import { createSignal, onCleanup } from "solid-js";
import { GenUIChat, type GenUIAction, type GenUIChatMessage } from "@ashlar-ui/genui";

const SUGGESTIONS = [
  "Compare Q1 revenue by region",
  "Check production latency",
  "Spin up a preview environment",
];

function mockReply(prompt: string): string {
  const lower = prompt.toLowerCase();
  if (lower.includes("latency") || lower.includes("incident") || lower.includes("production")) {
    return `Production is mostly healthy, with a brief p99 spike in **eu-west-1** that auto-scaled cleanly:

\`\`\`openui
root = Stack([banner, grid, actions])
banner = Callout("eu-west-1 p99 elevated (340ms)", "4 replicas joined at 18:10 UTC; latency is trending down.", "warning")
grid = Grid([p99, cpu], 2)
p99 = Metric("Checkout p99", "340ms", "-88ms", "up", [480, 460, 428, 390, 360, 340])
cpu = Gauge(62, "Cluster CPU %", 0, 100)
actions = Stack([rollback, ack], "horizontal", "sm")
rollback = Button("Trigger Rollback", "incident:rollback", "destructive", { region: "eu-west-1" })
ack = Button("Acknowledge", "incident:ack", "outline", { id: "INC-412" })
\`\`\`

Want me to hold the next canary until p99 drops under 200ms?`;
  }

  if (lower.includes("preview") || lower.includes("deploy") || lower.includes("environment")) {
    return `Configure your branch preview below — submitting sends a structured action straight to the host:

\`\`\`openui
root = Card([frm], "Launch Preview Environment", "Isolated per pull request")
frm = Form("preview", [branch, region, seed], "Launch Preview", "preview:launch")
branch = TextField("branch", "Branch", "feat/genui-chat", "feat/genui-chat", true)
region = SelectField("region", "Region", ["hnd1 (Tokyo)", "iad1 (US East)", "fra1 (Frankfurt)"], "hnd1 (Tokyo)")
seed = SwitchField("seed", "Seed demo data", "Load sample metrics and accounts", true)
\`\`\``;
  }

  return `Here is your Q1 revenue breakdown across regions — North America leads with **+18.4%** quarter-over-quarter growth:

\`\`\`openui
root = Stack([kpis, chart, actions])
kpis = Grid([arr, growth], 2)
arr = Metric("Q1 Total ARR", "$142.8K", "+16.1%", "up", [108, 115, 121, 129, 136, 142.8])
growth = Metric("Enterprise Share", "64%", "+5.2%", "up", [56, 58, 59, 61, 63, 64])
chart = BarChart(["NA", "EMEA", "APAC", "LATAM"], [rev])
rev = Series("Q1 Revenue ($K)", [74, 41, 21, 6.8], "chart-1")
actions = Stack([drill, exportBtn], "horizontal", "sm")
drill = Button("Inspect APAC", "region:inspect", "secondary", { region: "APAC" })
exportBtn = Button("Export CSV", "export:csv", "outline")
\`\`\`

Click any action button above to send a follow-up turn back to the assistant.`;
}

function actionFollowUp(action: GenUIAction): string {
  if (action.type === "preview:launch") {
    const vals = (action.payload?.values ?? {}) as Record<string, unknown>;
    return `Preview environment queued for **${String(vals.branch ?? "main")}** in **${String(vals.region ?? "hnd1")}**:

\`\`\`openui
root = Callout("Preview deploying", "Estimated ready time: ~25 seconds. URL will post automatically once healthy.", "success")
\`\`\``;
  }
  return `Executed host action \`${action.type}\` with payload \`${JSON.stringify(action.payload ?? {})}\`.

\`\`\`openui
root = Callout("Action handled", "Your application received ${action.type} cleanly without executing generated code.", "info")
\`\`\``;
}

export default function GenerativeUIChatExample() {
  const [messages, setMessages] = createSignal<GenUIChatMessage[]>([]);
  const [busy, setBusy] = createSignal(false);

  let timer: ReturnType<typeof setInterval> | undefined;
  let seq = 0;

  const stop = () => {
    if (timer) {
      clearInterval(timer);
      timer = undefined;
    }
    setBusy(false);
    setMessages((prev) => prev.map((m) => (m.streaming ? { ...m, streaming: false } : m)));
  };
  onCleanup(() => {
    if (timer) {
      clearInterval(timer);
      timer = undefined;
    }
  });

  function streamAssistant(fullText: string) {
    stop();
    const id = `a-${++seq}`;
    setBusy(true);
    setMessages((prev) => [...prev, { id, role: "assistant", content: "", streaming: true }]);
    let cursor = 0;
    timer = setInterval(() => {
      cursor = Math.min(fullText.length, cursor + 22);
      const done = cursor >= fullText.length;
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, content: fullText.slice(0, cursor), streaming: !done } : m)),
      );
      if (done) stop();
    }, 26);
  }

  function send(text: string) {
    const id = `u-${++seq}`;
    setMessages((prev) => [...prev, { id, role: "user", content: text }]);
    streamAssistant(mockReply(text));
  }

  function onAction(action: GenUIAction) {
    streamAssistant(actionFollowUp(action));
  }

  return (
    <div class="h-[34rem] w-full max-w-3xl">
      <GenUIChat
        messages={messages()}
        onSend={send}
        onAction={onAction}
        busy={busy()}
        onStop={stop}
        suggestions={SUGGESTIONS}
      />
    </div>
  );
}
