import { Rating } from "@ashlar-ui/ui/components/rating";

export default function RatingSizes() {
  return (
    <div class="flex flex-col items-center gap-3">
      <Rating size="sm" defaultValue={3} aria-label="Small rating" />
      <Rating defaultValue={3} aria-label="Default rating" />
      <Rating size="lg" defaultValue={3} aria-label="Large rating" />
    </div>
  );
}
