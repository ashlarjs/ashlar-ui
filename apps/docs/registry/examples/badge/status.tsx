import { Badge } from "@ashlar-ui/ui/components/badge";

export default function BadgeStatus() {
  return (
    <div class="flex flex-col items-center gap-3">
      <div class="flex flex-wrap items-center justify-center gap-2">
        <Badge variant="info" live>
          Running
        </Badge>
        <Badge variant="success-soft" dot>
          Filled
        </Badge>
        <Badge variant="warning-soft" dot>
          Needs review
        </Badge>
        <Badge variant="destructive-soft" dot>
          Rejected
        </Badge>
      </div>
      <div class="flex flex-wrap items-center justify-center gap-2">
        <Badge variant="primary" count={3} />
        <Badge count={1234} max={999} />
        <Badge variant="destructive" size="sm" count={12} />
      </div>
    </div>
  );
}
