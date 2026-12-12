import { Input } from "@ashlar-ui/ui/components/input"
import { Label } from "@ashlar-ui/ui/components/label"

export default function InputFile() {
  return (
    <div class="flex w-full max-w-xs flex-col gap-2">
      <Label for="input-receipt">Receipt</Label>
      <Input id="input-receipt" type="file" accept="image/*,.pdf" />
    </div>
  );
}
