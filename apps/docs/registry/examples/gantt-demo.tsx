import { createSignal } from "solid-js";
import { Gantt, type GanttTask } from "@ashlar-ui/ui/components/gantt";

/** Midnight `n` days from today. */
const d = (n: number) => {
  const t = new Date();
  return new Date(t.getFullYear(), t.getMonth(), t.getDate() + n);
};

export default function GanttDemo() {
  const [tasks, setTasks] = createSignal<GanttTask[]>([
    { id: "plan", name: "Planning", start: d(-10), end: d(0) },
    { id: "brief", name: "Write the brief", parentId: "plan", start: d(-10), end: d(-6), progress: 1, color: 1 },
    { id: "research", name: "User research", parentId: "plan", start: d(-6), end: d(0), progress: 0.8, color: 1, dependencies: ["brief"] },
    { id: "build", name: "Build", start: d(0), end: d(18) },
    { id: "design", name: "Design system", parentId: "build", start: d(0), end: d(6), progress: 0.4, color: 3, dependencies: ["research"] },
    { id: "api", name: "API", parentId: "build", start: d(2), end: d(12), progress: 0.2, color: 2, dependencies: ["research"] },
    { id: "web", name: "Web app", parentId: "build", start: d(6), end: d(18), progress: 0, color: 4, dependencies: ["design"] },
    { id: "beta", name: "Beta", start: d(18), end: d(18), milestone: true, dependencies: ["web", "api"] },
    { id: "launch", name: "Launch week", start: d(19), end: d(24), color: 6, dependencies: ["beta"] },
  ]);
  return <Gantt label="Product launch" tasks={tasks()} onTasksChange={setTasks} defaultZoom="day" class="h-[28rem] w-[60rem] max-w-full" />;
}
