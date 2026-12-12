import { createSignal } from "solid-js";
import { FileUpload, type FileRejection } from "@ashlar-ui/ui/components/file-upload";

export default function FileUploadValidation() {
  const [log, setLog] = createSignal<FileRejection[]>([]);
  return (
    <div class="flex w-96 max-w-full flex-col gap-2">
      <FileUpload accept="image/png,image/jpeg,.pdf" maxSize={2 * 1024 * 1024} maxFiles={3} hint="PNG, JPG or PDF · up to 2 MB · at most 3 files" onReject={setLog} />
      <p class="text-ui-sm text-muted-foreground">Last rejections: {log().map((r) => r.reason).join(", ") || "none"}</p>
    </div>
  );
}
