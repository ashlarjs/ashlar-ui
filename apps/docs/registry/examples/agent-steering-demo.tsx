import { Button } from "@ashlar-ui/ui/components/button";
import { createSignal, onCleanup } from "solid-js";
import {
  AgentSteering,
  type SteeringNote,
  type SteeringPlanItem,
} from "@ashlar-ui/ui/components/agent-steering";

const BASE_PLAN: SteeringPlanItem[] = [
  { id: "p1", title: "Read billing API spec", status: "done" },
  { id: "p2", title: "Draft invoice reconciliation script", status: "running" },
  { id: "p3", title: "Run unit tests on currency rounding", status: "upcoming" },
  { id: "p4", title: "Prepare pull request summary", status: "upcoming" },
];

const LABELS = {
  heading: "Live Agent Steering",
  statusWorking: "Working",
  statusPaused: "Interrupted",
  statusIdle: "Finished",
  queueHeading: "Queued for next step",
  glidingTag: "Gliding into plan",
  steeredTag: "Steered",
  interruptedTag: "Interrupted",
  placeholder: "Guide the next step or interrupt immediately...",
  queueAction: "Queue next",
  interruptAction: "Interrupt now",
  sendNow: "Interrupt",
  dismiss: "Dismiss note",
  resumeAction: "Resume",
  emptyQueue: "Queue a note to inject cleanly at the next step boundary.",
};

export default function AgentSteeringDemo() {
  const [status, setStatus] = createSignal<"working" | "paused" | "idle">("working");
  const [plan, setPlan] = createSignal<SteeringPlanItem[]>(BASE_PLAN);
  const [queue, setQueue] = createSignal<SteeringNote[]>([
    { id: "n1", text: "Keep HKD formatting to 2 decimals" },
  ]);
  const timers: Array<ReturnType<typeof setTimeout>> = [];
  let seq = 2;

  const schedule = (fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    timers.push(id);
  };
  const clearAll = () => {
    while (timers.length) clearTimeout(timers.pop());
  };
  onCleanup(clearAll);

  const scheduleTick = () => {
    clearAll();
    if (status() !== "working") return;
    schedule(stepForward, 2600);
  };

  const insertSteeredRunning = (text: string, markCurrent: "done" | "interrupted") => {
    const newId = `st-${seq++}`;
    setPlan((prev) => {
      const idx = prev.findIndex((p) => p.status === "running");
      const updated = prev.map((p, i) => (i === idx ? { ...p, status: markCurrent } : p));
      const insertAt = idx >= 0 ? idx + 1 : updated.length;
      updated.splice(insertAt, 0, {
        id: newId,
        title: text,
        status: "running",
        steered: true,
        entering: true,
      });
      return updated;
    });
    schedule(
      () => setPlan((prev) => prev.map((p) => (p.id === newId ? { ...p, entering: false } : p))),
      400,
    );
  };

  const stepForward = () => {
    if (status() !== "working") return;
    const nextNote = queue()[0];
    if (nextNote) {
      setQueue((prev) => prev.map((n, i) => (i === 0 ? { ...n, gliding: true } : n)));
      schedule(() => {
        setQueue((prev) => prev.filter((n) => n.id !== nextNote.id));
        insertSteeredRunning(nextNote.text, "done");
        scheduleTick();
      }, 340);
      return;
    }
    let hasNext = false;
    setPlan((prev) => {
      const idx = prev.findIndex((p) => p.status === "running");
      const next = prev.map((p, i) => (i === idx ? { ...p, status: "done" as const } : p));
      const upcomingIdx = next.findIndex((p) => p.status === "upcoming");
      if (upcomingIdx >= 0) {
        hasNext = true;
        const target = next[upcomingIdx];
        if (target) next[upcomingIdx] = { ...target, status: "running" };
      }
      return next;
    });
    if (hasNext) scheduleTick();
    else setStatus("idle");
  };

  const interruptWith = (text?: string) => {
    clearAll();
    if (text) {
      setStatus("working");
      insertSteeredRunning(text, "interrupted");
      scheduleTick();
      return;
    }
    setPlan((prev) =>
      prev.map((p) => (p.status === "running" ? { ...p, status: "interrupted" } : p)),
    );
    setStatus("paused");
  };

  const resume = () => {
    setStatus("working");
    setPlan((prev) => {
      const upIdx = prev.findIndex((p) => p.status === "upcoming");
      return upIdx >= 0
        ? prev.map((p, i) => (i === upIdx ? { ...p, status: "running" } : p))
        : prev;
    });
    scheduleTick();
  };

  const reset = () => {
    clearAll();
    setStatus("working");
    setPlan(BASE_PLAN.map((p) => ({ ...p })));
    setQueue([{ id: `n${seq++}`, text: "Keep HKD formatting to 2 decimals" }]);
    scheduleTick();
  };

  schedule(stepForward, 2600);

  return (
    <div class="w-full min-w-0 max-w-lg mx-auto p-4 flex flex-col gap-3">
      <AgentSteering
        status={status()}
        plan={plan()}
        queue={queue()}
        labels={LABELS}
        onQueueNote={(text) => setQueue((prev) => [...prev, { id: `n${seq++}`, text }])}
        onInterrupt={interruptWith}
        onPromoteNote={(id) => {
          const found = queue().find((n) => n.id === id);
          if (!found) return;
          setQueue((prev) => prev.filter((n) => n.id !== id));
          interruptWith(found.text);
        }}
        onDismissNote={(id) => setQueue((prev) => prev.filter((n) => n.id !== id))}
        onResume={resume}
      />
      <div class="flex justify-end">
        <Button size="sm" variant="outline" type="button" onClick={reset}>
          Reset demo
        </Button>
      </div>
    </div>
  );
}
