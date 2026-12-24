import { Button } from "@ashlar-ui/ui/components/button";
import { createSignal } from "solid-js";
import {
  DelegateBoard,
  type DelegateAgent,
  type DelegateMode,
  type DelegateTask,
} from "@ashlar-ui/ui/components/delegate-board";

const NOW_MIN = 540; // 09:00

const INITIAL_QUEUE: DelegateTask[] = [
  { id: "t1", title: "Audit auth PR", durationMin: 25, tag: "Review" },
  { id: "t2", title: "Generate release notes", durationMin: 15, tag: "Docs" },
  { id: "t3", title: "Reproduce flaky CI", durationMin: 40, tag: "Debug" },
  { id: "t4", title: "Sync schema types", durationMin: 20, tag: "Build" },
];

const INITIAL_AGENTS: DelegateAgent[] = [
  { id: "a1", name: "Scout", role: "Code review", busyUntilMin: 540, activeTasks: [] },
  {
    id: "a2",
    name: "Forge",
    role: "Build & test",
    busyUntilMin: 565,
    activeTasks: [{ id: "a2-0", title: "Run integration suite", durationMin: 25 }],
  },
  {
    id: "a3",
    name: "Quill",
    role: "Docs & triage",
    busyUntilMin: 585,
    activeTasks: [{ id: "a3-0", title: "Draft changelog", durationMin: 45 }],
  },
];

export default function DelegateBoardDemo() {
  const [mode, setMode] = createSignal<DelegateMode>("manual");
  const [queue, setQueue] = createSignal<DelegateTask[]>(INITIAL_QUEUE);
  const [agents, setAgents] = createSignal<DelegateAgent[]>(INITIAL_AGENTS);
  const [seq, setSeq] = createSignal(5);

  const assignTaskToAgent = (task: DelegateTask, agentId: string) => {
    setAgents((list) =>
      list.map((a) =>
        a.id === agentId
          ? {
              ...a,
              busyUntilMin: Math.max(NOW_MIN, a.busyUntilMin) + task.durationMin,
              activeTasks: [...a.activeTasks, task],
            }
          : a,
      ),
    );
  };

  const handleAssign = (taskId: string, agentId: string) => {
    const task = queue().find((t) => t.id === taskId);
    if (!task) return;
    setQueue((q) => q.filter((t) => t.id !== taskId));
    assignTaskToAgent(task, agentId);
  };

  const handleUnassign = (taskId: string, agentId: string) => {
    const agent = agents().find((a) => a.id === agentId);
    const task = agent?.activeTasks.find((t) => t.id === taskId);
    if (!agent || !task) return;
    setAgents((list) =>
      list.map((a) => {
        if (a.id !== agentId) return a;
        const remaining = a.activeTasks.filter((t) => t.id !== taskId);
        const total = remaining.reduce((sum, item) => sum + item.durationMin, 0);
        return { ...a, activeTasks: remaining, busyUntilMin: NOW_MIN + total };
      }),
    );
    setQueue((q) => [...q, task]);
  };

  const addIncoming = () => {
    const id = `t${seq()}`;
    const durations = [15, 20, 30, 35];
    const task: DelegateTask = {
      id,
      title: `Incoming task #${seq()}`,
      durationMin: durations[seq() % durations.length] ?? 20,
      tag: "New",
    };
    setSeq((n) => n + 1);
    if (mode() === "auto") {
      const earliest = [...agents()].sort(
        (a, b) => Math.max(NOW_MIN, a.busyUntilMin) - Math.max(NOW_MIN, b.busyUntilMin),
      )[0];
      if (earliest) {
        assignTaskToAgent(task, earliest.id);
        return;
      }
    }
    setQueue((q) => [...q, task]);
  };

  return (
    <div class="w-full min-w-0 max-w-3xl mx-auto p-4 space-y-3">
      <div class="flex items-center justify-between gap-2 text-ui-sm">
        <span class="text-muted-foreground tabular-nums">Current time: 09:00</span>
        <Button size="sm" variant="default" type="button" onClick={addIncoming}>
          + New incoming task
        </Button>
      </div>
      <DelegateBoard
        nowMin={NOW_MIN}
        mode={mode()}
        onModeChange={setMode}
        queue={queue()}
        agents={agents()}
        onAssign={handleAssign}
        onUnassign={handleUnassign}
        labels={{
          title: "Delegate Board",
          modeManual: "Manual",
          modeAuto: "Auto",
          queueTitle: "Unassigned queue",
          queueEmpty: "All tasks delegated.",
          freeNow: "Free now",
          busyUntil: "Busy until",
          nextUp: "Next free",
          minUnit: "m",
          autoHint: "New tasks route automatically to whoever is free first.",
          dragHint: "Drag a task onto an agent (or click to pick) to preview busy-until time.",
          unassignAria: "Unassign",
        }}
      />
    </div>
  );
}
