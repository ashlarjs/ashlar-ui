import { createSignal } from "solid-js";
import { Kanban, KanbanCardBody, type KanbanColumnDef } from "@ashlar-ui/ui/components/kanban";

type Task = { id: string; column: string; title: string; tag: string; due: string };

const dot = (color: string) => <span class="size-2 rounded-full" style={{ background: color }} />;

export default function KanbanDemo() {
  const columns: KanbanColumnDef[] = [
    { id: "backlog", title: "Backlog", icon: dot("var(--muted-foreground)") },
    { id: "doing", title: "In progress", icon: dot("var(--warning)"), limit: 3 },
    { id: "review", title: "Review", icon: dot("var(--info)") },
    { id: "done", title: "Done", icon: dot("var(--success)") },
  ];
  const [tasks, setTasks] = createSignal<Task[]>([
    { id: "t1", column: "backlog", title: "Draft the Q3 roadmap", tag: "Planning", due: "Jul 2" },
    { id: "t2", column: "backlog", title: "Audit empty states", tag: "Design", due: "Jul 4" },
    { id: "t3", column: "backlog", title: "Rate-limit the export API", tag: "Backend", due: "Jul 9" },
    { id: "t4", column: "doing", title: "Onboarding checklist", tag: "Design", due: "Jun 28" },
    { id: "t5", column: "doing", title: "Migrate billing webhooks", tag: "Backend", due: "Jun 30" },
    { id: "t6", column: "review", title: "Dark mode for charts", tag: "Frontend", due: "Jun 27" },
    { id: "t7", column: "done", title: "Ship the CSV importer", tag: "Frontend", due: "Jun 20" },
  ]);
  return (
    <Kanban label="Sprint board" columns={columns} items={tasks()} onItemsChange={setTasks} getItemLabel={(t) => t.title} class="h-96 w-full">
      {(task) => (
        <KanbanCardBody
          title={task.title}
          meta={task.due}
          footer={<span class="rounded-md bg-muted px-1.5 py-0.5 text-ui-xs font-medium text-secondary-foreground">{task.tag}</span>}
        />
      )}
    </Kanban>
  );
}
