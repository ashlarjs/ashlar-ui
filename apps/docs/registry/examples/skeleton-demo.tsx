import { Skeleton } from "@ashlar-ui/ui/components/skeleton"

export default function SkeletonDemo() {
  return (
    <div class="flex w-full max-w-xs items-center gap-3" aria-busy="true" aria-label="Loading profile">
      <Skeleton shape="circle" class="size-10" />
      <div class="flex flex-1 flex-col gap-2">
        <Skeleton class="h-3.5 w-3/5" />
        <Skeleton class="h-3 w-4/5" />
      </div>
    </div>
  );
}
