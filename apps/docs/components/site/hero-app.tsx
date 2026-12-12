import { For, Show, createSignal, onSettled } from "solid-js";
import { AgentLog, type AgentLogStep } from "@ashlar-ui/ui/components/agent-log";
import { Avatar } from "@ashlar-ui/ui/components/avatar";
import { Badge } from "@ashlar-ui/ui/components/badge";
import { ChatComposer } from "@ashlar-ui/ui/components/chat-composer";
import { ChatMessage } from "@ashlar-ui/ui/components/chat-message";
import {
  SimpleTable,
  SimpleTableBody,
  SimpleTableCell,
  SimpleTableHead,
  SimpleTableHeader,
  SimpleTableRow,
} from "@ashlar-ui/ui/components/simple-table";
import {
  StatCard,
  StatCardDelta,
  StatCardFooter,
  StatCardHeader,
  StatCardHint,
  StatCardLabel,
  StatCardSparkline,
  StatCardValue,
} from "@ashlar-ui/ui/components/stat-card";
import { WindowFrame, WindowFrameBar, WindowFrameBody, WindowFrameTitle } from "@ashlar-ui/ui/components/window-frame";
import { reducedMotion } from "@ashlar-ui/ui/lib/motion";
import { cn } from "@ashlar-ui/ui/lib/utils";
import { BookIcon, BoxIcon, FileTextIcon, SettingsIcon, SparklesIcon } from "@ashlar-ui/ui/icons";

/*
 * The landing page's hero: a small analytics workspace ("Lumen") built only from AshlarUI parts.
 * The agent panel works through a question on a loop while the window is on screen: its steps land
 * in an AgentLog, the answer streams into a ChatMessage, and the composer glows while it's busy.
 * Under reduced motion it shows the finished state and stays still.
 */

const STATS = [
  { label: "Users", value: "18,240", delta: 6.2, trend: [12, 13, 12, 14, 15, 15, 17, 18] },
  { label: "Trials", value: "312", delta: 8.4, trend: [240, 252, 249, 270, 281, 290, 301, 312] },
  { label: "Churn", value: "1.9%", delta: 0.4, invert: true, trend: [1.4, 1.5, 1.5, 1.6, 1.7, 1.8, 1.8, 1.9] },
];

const ACCOUNTS = [
  { name: "Halden & Co", owner: "Mara Lindqvist", plan: "Team", status: ["Healthy", "success"] },
  { name: "Northpine", owner: "Tomás Ferreira", plan: "Business", status: ["At risk", "warning"] },
  { name: "Quill Studio", owner: "Aiko Tanaka", plan: "Team", status: ["Healthy", "success"] },
  { name: "Brightside", owner: "Jonah Weiss", plan: "Starter", status: ["Churned", "destructive"] },
] as const;

const NAV = [
  { label: "Overview", icon: BoxIcon, active: true },
  { label: "Reports", icon: FileTextIcon },
  { label: "Playbooks", icon: BookIcon },
  { label: "Settings", icon: SettingsIcon },
];

const QUESTION = "Why did churn tick up this week?";
const STEPS: AgentLogStep[] = [
  { label: "Read 1,284 sessions", detail: "Mar 3 – Mar 9" },
  { label: "Compared cancelled accounts", detail: "12 of 14 skipped setup" },
  { label: "Found the drop-off", detail: "Onboarding, step 3 of 5" },
];
const ANSWER =
  "Most of the cancelled accounts never connected a data source.\nStep 3 asks for an API key before showing any value; moving it after the first report should help.";

type Phase = "idle" | "working" | "answering" | "done";

function useAgentLoop() {
  const [steps, setSteps] = createSignal<AgentLogStep[]>([]);
  const [answer, setAnswer] = createSignal("");
  const [phase, setPhase] = createSignal<Phase>("idle");
  let root: HTMLElement | undefined;
  const bind = (el: HTMLElement) => (root = el);

  onSettled(() => {
    if (reducedMotion()) {
      setSteps(STEPS);
      setAnswer(ANSWER);
      setPhase("done");
      return;
    }
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    let visible = false;
    let running = false;

    const run = () => {
      running = true;
      setSteps([]);
      setAnswer("");
      setPhase("working");
      STEPS.forEach((s, i) => at(700 + i * 900, () => setSteps((x) => [...x, s])));
      const start = 700 + STEPS.length * 900 + 300;
      at(start, () => setPhase("answering"));
      const words = ANSWER.split(/(?<=\s)/);
      words.forEach((_, i) => at(start + 120 + i * 55, () => setAnswer(words.slice(0, i + 1).join(""))));
      const end = start + 120 + words.length * 55;
      at(end, () => setPhase("done"));
      // Rest on the finished answer, then go again if anyone is still looking.
      at(end + 6000, () => {
        running = false;
        if (visible) run();
      });
    };

    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      if (visible && !running) run();
    });
    if (root) io.observe(root);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  });

  return { steps, answer, phase, bind };
}

export default function HeroApp(props: { class?: string; caption?: string }) {
  const agent = useAgentLoop();
  return (
    <figure ref={agent.bind} class={props.class}>
      <figcaption class="sr-only">{props.caption ?? "An example analytics app built from AshlarUI components, with an agent answering a question."}</figcaption>
      {/* A picture of an app, not a working one: kept out of the tab order and the accessibility tree. */}
      <WindowFrame variant="glass" aria-hidden="true" inert class="w-full">
        <WindowFrameBar>
          <WindowFrameTitle>Lumen · Weekly review</WindowFrameTitle>
        </WindowFrameBar>
        <WindowFrameBody class="grid min-h-[26rem] grid-cols-1 bg-background md:grid-cols-[minmax(0,1fr)_17rem] lg:grid-cols-[9.5rem_minmax(0,1fr)_18rem]">
          {/* Nav: plain rows, the way an app's own sidebar would sit. */}
          <nav aria-hidden="true" class="hidden flex-col gap-0.5 border-e border-border p-2 lg:flex">
            <For each={NAV}>
              {(n) => (
                <span
                  class={cn(
                    "flex h-7 items-center gap-2 rounded-control-md px-2 text-ui [&_svg]:size-3.5",
                    n.active ? "bg-secondary font-medium text-foreground" : "text-muted-foreground",
                  )}
                >
                  <n.icon />
                  {n.label}
                </span>
              )}
            </For>
          </nav>

          <div class="flex min-w-0 flex-col gap-3 p-3">
            <div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <For each={STATS}>
                {(s) => (
                  <StatCard>
                    <StatCardHeader>
                      <StatCardLabel>{s.label}</StatCardLabel>
                      <StatCardDelta value={s.delta} invert={"invert" in s && s.invert} />
                    </StatCardHeader>
                    <StatCardValue>{s.value}</StatCardValue>
                    <StatCardFooter>
                      <StatCardHint>7 days</StatCardHint>
                      <StatCardSparkline values={s.trend} />
                    </StatCardFooter>
                  </StatCard>
                )}
              </For>
            </div>
            <SimpleTable size="sm" class="max-sm:hidden">
              <SimpleTableHeader>
                <SimpleTableRow>
                  <SimpleTableHead>Account</SimpleTableHead>
                  <SimpleTableHead>Owner</SimpleTableHead>
                  <SimpleTableHead>Plan</SimpleTableHead>
                  <SimpleTableHead>Health</SimpleTableHead>
                </SimpleTableRow>
              </SimpleTableHeader>
              <SimpleTableBody>
                <For each={ACCOUNTS}>
                  {(a) => (
                    <SimpleTableRow>
                      <SimpleTableCell class="font-medium">{a.name}</SimpleTableCell>
                      <SimpleTableCell>
                        <span class="flex items-center gap-2">
                          <Avatar name={a.owner} size="xs" />
                          <span class="truncate">{a.owner}</span>
                        </span>
                      </SimpleTableCell>
                      <SimpleTableCell class="text-muted-foreground">{a.plan}</SimpleTableCell>
                      <SimpleTableCell>
                        <Badge variant={a.status[1]} dot size="sm">
                          {a.status[0]}
                        </Badge>
                      </SimpleTableCell>
                    </SimpleTableRow>
                  )}
                </For>
              </SimpleTableBody>
            </SimpleTable>
          </div>

          <aside class="flex min-h-[22rem] flex-col gap-3 border-border bg-shell/60 p-3 max-md:border-t md:border-s">
            <header class="flex items-center gap-2">
              <Avatar kind="agent" name="Lumen agent" size="sm" working={agent.phase() === "working"} />
              <span class="text-ui font-medium">Agent</span>
              <SparklesIcon class="ms-auto size-3.5 text-muted-foreground" />
            </header>
            <div class="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden">
              <ChatMessage from="user" text={QUESTION} />
              <AgentLog aria-label="Agent steps" steps={agent.steps()} running={agent.phase() === "working"} workingLabel="Looking into it" />
              <Show when={agent.answer()}>
                <ChatMessage from="assistant" text={agent.answer()} streaming={agent.phase() === "answering"} actions={false} />
              </Show>
            </div>
            <ChatComposer
              placeholder="Ask about this week"
              busy={agent.phase() === "working" || agent.phase() === "answering"}
              onSubmit={() => {}}
              disabled
            />
          </aside>
        </WindowFrameBody>
      </WindowFrame>
    </figure>
  );
}
