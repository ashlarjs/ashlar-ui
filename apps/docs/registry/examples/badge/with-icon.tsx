import { CheckIcon, ClockIcon, WarningIcon } from "@ashlar-ui/ui/icons"
import { Badge } from "@ashlar-ui/ui/components/badge"

export default function BadgeWithIcon() {
  return (
    <div class="flex flex-wrap items-center justify-center gap-2">
      <Badge variant="success">
        <CheckIcon />
        Delivered
      </Badge>
      <Badge variant="warning">
        <ClockIcon />
        Due Friday
      </Badge>
      <Badge variant="destructive" size="sm">
        <WarningIcon />
        Overdue
      </Badge>
    </div>
  );
}
