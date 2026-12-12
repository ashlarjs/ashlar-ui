import { ProgressTracker } from "@ashlar-ui/ui/components/progress-tracker";

export default function ProgressTrackerDemo() {
  return (
    <ProgressTracker
      steps={[
        { id: "profile", label: "Fill in your profile", done: true },
        { id: "invite", label: "Invite a teammate" },
        { id: "project", label: "Create your first project" },
        { id: "connect", label: "Connect your calendar" },
      ]}
    />
  );
}
