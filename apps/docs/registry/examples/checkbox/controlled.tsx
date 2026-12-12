import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { Checkbox } from "@ashlar-ui/ui/components/checkbox";

export default function CheckboxControlled() {
  const [accepted, setAccepted] = createSignal(false);

  return (
    <div class="flex max-w-xs flex-col items-start gap-4">
      <Checkbox checked={accepted()} onChange={setAccepted} label="I agree to the terms of service" />
      <Button size="sm" disabled={!accepted()}>
        Create account
      </Button>
    </div>
  );
}
