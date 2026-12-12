import { Input } from "@ashlar-ui/ui/components/input"
import { Label } from "@ashlar-ui/ui/components/label"

export default function LabelWithInput() {
  return (
    <div class="flex w-full max-w-xs flex-col gap-2">
      <Label for="label-full-name">Full name</Label>
      <Input id="label-full-name" autocomplete="name" placeholder="Dana Reyes" />
    </div>
  );
}
