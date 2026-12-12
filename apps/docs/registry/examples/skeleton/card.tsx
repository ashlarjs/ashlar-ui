import { Card, CardContent, CardHeader } from "@ashlar-ui/ui/components/card"
import { Skeleton } from "@ashlar-ui/ui/components/skeleton"

export default function SkeletonCard() {
  return (
    <Card class="w-full max-w-xs" aria-busy="true" aria-label="Loading">
      <CardHeader>
        <Skeleton class="h-4 w-2/5" />
      </CardHeader>
      <CardContent class="flex flex-col gap-2">
        <Skeleton shape="card" class="aspect-video w-full" />
        <Skeleton class="h-3 w-full" />
        <Skeleton class="h-3 w-3/4" />
      </CardContent>
    </Card>
  );
}
