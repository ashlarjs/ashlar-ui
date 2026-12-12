import { Separator } from "@ashlar-ui/ui/components/separator"

const rows = [
  ["Plan", "Team"],
  ["Seats", "8 of 10"],
  ["Renews", "Nov 1, 2026"],
]

export default function SeparatorList() {
  return (
    <div class="flex w-full max-w-xs flex-col gap-2.5 text-ui">
      {rows.map(([k, v], i) => (
        <div class="flex flex-col gap-2.5">
          {i > 0 && <Separator />}
          <div class="flex justify-between">
            <span class="text-muted-foreground">{k}</span>
            <span class="tabular-nums">{v}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
