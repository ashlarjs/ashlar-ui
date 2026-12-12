import { Badge } from "@ashlar-ui/ui/components/badge"

export default function BadgeSizes() {
  return (
    <div class="flex flex-col items-center gap-3">
      <div class="flex flex-wrap items-center justify-center gap-2">
        <Badge>Chip</Badge>
        <Badge variant="primary">Beta</Badge>
        <Badge variant="success">Paid</Badge>
        <Badge variant="outline">Draft</Badge>
      </div>
      <div class="flex flex-wrap items-center justify-center gap-2">
        <Badge size="sm">Chip</Badge>
        <Badge size="sm" variant="primary">
          Beta
        </Badge>
        <Badge size="sm" variant="success">
          Paid
        </Badge>
        <Badge size="sm" variant="outline">
          Draft
        </Badge>
      </div>
    </div>
  );
}
