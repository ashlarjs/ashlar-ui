import { For } from "solid-js";
import { GeneratedAvatar } from "@ashlar-ui/ui/components/generated-avatar";

const PEOPLE = ["mara", "theo", "ines", "kenji", "ada", "lior"];

export default function GeneratedAvatarDemo() {
  return (
    <div class="flex flex-col items-start gap-4">
      <div class="flex gap-3">
        <For each={PEOPLE}>{(seed) => <GeneratedAvatar seed={seed} size="lg" variant="ghost" />}</For>
      </div>
      <div class="flex gap-3">
        <For each={PEOPLE}>{(seed) => <GeneratedAvatar seed={seed} size="lg" background="squircle" shape="rounded" expression="happy" />}</For>
      </div>
    </div>
  );
}
