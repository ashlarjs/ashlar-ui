import { TaskTrail } from "@ashlar-ui/ui/components/task-trail";

export default function TaskTrailDemo() {
  return (
    <div class="w-full max-w-md">
      <TaskTrail steps={["Open the file", "Read questions", "Check answers"]} count="2 / 4" />
    </div>
  );
}
