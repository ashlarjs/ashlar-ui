import { createSignal } from "solid-js";
import { Field, FieldLabel } from "@ashlar-ui/ui/components/field";
import { FileUpload } from "@ashlar-ui/ui/components/file-upload";

export default function FileUploadDemo() {
  const [files, setFiles] = createSignal<File[]>([new File(["x".repeat(184_000)], "q3-report.pdf", { type: "application/pdf" })]);
  return (
    <Field class="w-96 max-w-full">
      <FieldLabel>Attachments</FieldLabel>
      <FileUpload value={files()} onChange={setFiles} hint="Any file, up to 25 MB" maxSize={25 * 1024 * 1024} />
    </Field>
  );
}
