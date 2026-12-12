import { Field, FieldDescription, FieldLabel } from "@ashlar-ui/ui/components/field";
import { FileUpload } from "@ashlar-ui/ui/components/file-upload";

export default function FileUploadCompact() {
  return (
    <Field class="w-80 max-w-full">
      <FieldLabel>Logo</FieldLabel>
      <FileUpload compact multiple={false} accept="image/*" title="Upload a logo" hint="Square, at least 256 px" />
      <FieldDescription>Shown in the sidebar and on invoices.</FieldDescription>
    </Field>
  );
}
