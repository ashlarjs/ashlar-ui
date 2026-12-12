import { CheckCircleIcon, FileIcon, XCircleIcon } from "@ashlar-ui/ui/icons";
import { Progress } from "@ashlar-ui/ui/components/progress";

const FILES = [
  { name: "q3-report.pdf", size: "2.4 MB", value: 100, state: "done" },
  { name: "brand-assets.zip", size: "48 MB", value: 62, state: "uploading" },
  { name: "export.csv", size: "310 KB", value: null, state: "queued" },
  { name: "raw-footage.mov", size: "2.1 GB", value: 18, state: "failed" },
] as const;

export default function ProgressSteps() {
  return (
    <ul class="flex w-full max-w-md flex-col divide-y divide-border-subtle rounded-xl bg-card shadow-raised">
      {FILES.map((f) => (
        <li class="flex items-center gap-3 px-4 py-3">
          <FileIcon class="size-4 shrink-0 text-muted-foreground" />
          <div class="flex min-w-0 flex-1 flex-col gap-1.5">
            <div class="flex justify-between text-ui-sm">
              <span class="truncate font-medium">{f.name}</span>
              <span class="text-muted-foreground">{f.state === "failed" ? "Failed" : f.state === "queued" ? "Queued" : f.size}</span>
            </div>
            <Progress size="sm" value={f.value} tone={f.state === "done" ? "success" : f.state === "failed" ? "destructive" : "default"} aria-label={f.name} />
          </div>
          {f.state === "done" && <CheckCircleIcon class="size-4 text-success-text" />}
          {f.state === "failed" && <XCircleIcon class="size-4 text-destructive-text" />}
        </li>
      ))}
    </ul>
  );
}
