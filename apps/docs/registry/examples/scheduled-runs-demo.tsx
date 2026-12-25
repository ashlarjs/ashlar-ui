import { Button } from "@ashlar-ui/ui/components/button";
import { createSignal } from "solid-js";
import {
  ScheduledRuns,
  type RunSession,
  type RunTask,
} from "@ashlar-ui/ui/components/scheduled-runs";

const INITIAL_SESSIONS: RunSession[] = [
  { id: "mon", dayLabel: "Mon", slotLabel: "Session 1", capacity: 100 },
  { id: "tue", dayLabel: "Tue", slotLabel: "Session 2", capacity: 100 },
  { id: "wed", dayLabel: "Wed", slotLabel: "Session 3", capacity: 80 },
  { id: "thu", dayLabel: "Thu", slotLabel: "Session 4", capacity: 100 },
  { id: "fri", dayLabel: "Fri", slotLabel: "Session 5", capacity: 80 },
];

const INITIAL_TASKS: RunTask[] = [
  { id: "r1", title: "Repo security sweep", units: 145, priority: "high" },
  { id: "r2", title: "PR triage", units: 25, priority: "normal" },
  { id: "r3", title: "Migration replay", units: 130, priority: "high" },
  { id: "r4", title: "Lint autofix", units: 15, priority: "low" },
  { id: "r5", title: "Docs sync", units: 30, priority: "normal" },
  { id: "r6", title: "Snapshot verify", units: 45, priority: "normal" },
];

export default function ScheduledRunsDemo() {
  const [sessions, setSessions] = createSignal<RunSession[]>(INITIAL_SESSIONS);
  const [tasks, setTasks] = createSignal<RunTask[]>(INITIAL_TASKS);
  const [selectedTaskId, setSelectedTaskId] = createSignal<string | null>("r1");
  const [seq, setSeq] = createSignal(7);

  const addTask = (title: string, units: number, priority: "high" | "normal") => {
    const id = `r${seq()}`;
    setSeq((n) => n + 1);
    setTasks((list) => [...list, { id, title: `${title} #${seq() - 1}`, units, priority }]);
    setSelectedTaskId(id);
  };

  const adjustCap = (delta: number) => {
    setSessions((list) => list.map((s) => ({ ...s, capacity: Math.max(40, s.capacity + delta) })));
  };

  return (
    <div class="w-full min-w-0 max-w-4xl mx-auto p-4 space-y-3">
      <div class="flex flex-wrap items-center gap-2 text-ui-sm">
        <Button
          size="sm"
          variant="outline"
          type="button"
          onClick={() => addTask("Quick check", 20, "normal")}
        >
          + Small task (20u)
        </Button>
        <Button
          size="sm"
          variant="default"
          type="button"
          onClick={() => addTask("Deep refactor", 135, "high")}
        >
          + Big task (135u)
        </Button>
        <Button size="sm" variant="outline" type="button" onClick={() => adjustCap(-20)}>
          Limit -20u
        </Button>
        <Button size="sm" variant="outline" type="button" onClick={() => adjustCap(20)}>
          Limit +20u
        </Button>
        <Button
          size="sm"
          variant="outline"
          type="button"
          onClick={() => {
            setSessions(INITIAL_SESSIONS);
            setTasks(INITIAL_TASKS);
            setSelectedTaskId("r1");
          }}
        >
          Reset
        </Button>
      </div>
      <ScheduledRuns
        sessions={sessions()}
        tasks={tasks()}
        selectedTaskId={selectedTaskId()}
        onSelectTask={setSelectedTaskId}
        onRemoveTask={(id) => setTasks((list) => list.filter((t) => t.id !== id))}
        labels={{
          title: "Scheduled Runs",
          unit: "u",
          freeLabel: "free",
          fullLabel: "Full",
          splitsLabel: "Split runs",
          overflowTitle: "Over weekly limit",
          emptySession: "No runs scheduled",
          removeAria: "Remove run",
          closeAria: "Clear selection",
        }}
      />
    </div>
  );
}
