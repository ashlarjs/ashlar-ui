import { Checkbox } from "@ashlar-ui/ui/components/checkbox"
import { Label } from "@ashlar-ui/ui/components/label"

export default function CheckboxWithDescription() {
  return (
    <Label class="max-w-xs items-start gap-3">
      <Checkbox defaultChecked />
      <span class="flex flex-col gap-1.5">
        Auto-approve small purchases
        <span class="text-xs leading-relaxed font-normal text-muted-foreground">
          Orders under $50 go through without asking. You still get a receipt.
        </span>
      </span>
    </Label>
  );
}
