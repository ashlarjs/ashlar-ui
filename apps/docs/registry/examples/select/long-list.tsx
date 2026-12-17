import { createSignal } from "solid-js";
import { Select, SelectContent, SelectTrigger, SelectValue } from "@ashlar-ui/ui/components/select";

// Every IANA time zone, over 400 rows. Past 100 options the listbox renders only the rows in view.
const zones = Intl.supportedValuesOf("timeZone");

export default function SelectLongList() {
  const [zone, setZone] = createSignal("Asia/Hong_Kong");
  return (
    <div class="flex flex-col items-start gap-3">
      <Select options={zones} value={zone()} onChange={(v) => v && setZone(v)} aria-label="Time zone">
        <SelectTrigger class="w-64">
          <SelectValue />
        </SelectTrigger>
        <SelectContent />
      </Select>
      <p class="text-ui-sm text-muted-foreground tabular-nums">{zones.length} time zones</p>
    </div>
  );
}
