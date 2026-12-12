import { createSignal } from "solid-js";
import { Switch } from "@ashlar-ui/ui/components/switch";

export default function SwitchControlled() {
  const [enabled, setEnabled] = createSignal(false);
  return (
    <div class="flex flex-col items-start gap-2">
      <Switch checked={enabled()} onChange={setEnabled} label="Vacation mode" />
      <p class="text-sm text-muted-foreground">
        {enabled() ? "Replies are paused until you switch this off." : "Your agent answers new messages as usual."}
      </p>
    </div>
  );
}
