import { TaskStatus } from "@ashlar-ui/ui/components/task-status";

export default function TaskStatusFailure() {
  return (
    <div class="flex min-h-48 w-full items-end justify-center pb-6">
    <TaskStatus
      steps={[
        { id: "read", label: "Reading files", state: "done" },
        { id: "build", label: "Compiling", state: "error", detail: "Unexpected token in index.tsx" },
        { id: "apply", label: "Applying update", state: "pending" },
      ]}
      defaultOpen
    />
    </div>
  );
}
