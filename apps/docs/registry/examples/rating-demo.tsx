import { createSignal } from "solid-js";
import { Rating } from "@ashlar-ui/ui/components/rating";

export default function RatingDemo() {
  const [stars, setStars] = createSignal<number | null>(4);
  return (
    <div class="flex flex-col items-center gap-2">
      <Rating aria-label="Rate this run" value={stars()} onChange={setStars} />
      <p class="text-ui-sm text-muted-foreground">{stars() ? `${stars()} of 5` : "Not rated"}</p>
    </div>
  );
}
