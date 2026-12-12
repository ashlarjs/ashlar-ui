import { createSignal } from "solid-js";
import { Select, SelectContent, SelectTrigger, SelectValue } from "@ashlar-ui/ui/components/select";

const zones = ["UTC", "Asia/Hong_Kong", "Europe/London", "America/New_York"];

export default function SelectControlled() {
  const [zone, setZone] = createSignal("Asia/Hong_Kong");
  const now = () => new Date().toLocaleTimeString("en-GB", { timeZone: zone(), hour: "2-digit", minute: "2-digit" });
  return (
    <div class="flex flex-col items-start gap-3">
      <Select options={zones} value={zone()} onChange={(v) => v && setZone(v)} aria-label="Time zone">
        <SelectTrigger class="w-56">
          <SelectValue />
        </SelectTrigger>
        <SelectContent />
      </Select>
      <p class="text-ui-sm text-muted-foreground tabular-nums">It is {now()} there.</p>
    </div>
  );
}
