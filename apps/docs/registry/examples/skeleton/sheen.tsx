import { Skeleton, SkeletonGroup } from "@ashlar-ui/ui/components/skeleton";

/** `animation="sheen"` sweeps every skeleton on the page in step; `line` keeps the text's row height. */
export default function SkeletonSheen() {
  return (
    <SkeletonGroup label="Loading comments" class="flex w-full max-w-sm flex-col gap-4">
      <div class="flex items-center gap-3">
        <Skeleton animation="sheen" shape="circle" class="size-9" />
        <div class="flex-1">
          <Skeleton animation="sheen" line class="h-2.5 w-1/3" />
          <Skeleton animation="sheen" line class="h-2.5 w-2/3" />
        </div>
      </div>
      <Skeleton animation="sheen" shape="card" class="h-24" />
    </SkeletonGroup>
  );
}
