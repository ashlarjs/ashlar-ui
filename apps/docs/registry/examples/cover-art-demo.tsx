import { For } from "solid-js";
import { CoverArt } from "@ashlar-ui/ui/components/cover-art";

const POSTS = ["shipping-faster", "notes-on-color", "the-quiet-release"];

export default function CoverArtDemo() {
  return (
    <div class="grid w-full max-w-2xl gap-3 sm:grid-cols-3">
      <For each={POSTS}>{(seed) => <CoverArt seed={seed} class="aspect-video rounded-xl" />}</For>
      <CoverArt seed="field-notes" renderer="ascii" class="aspect-video rounded-xl sm:col-span-2" />
      <CoverArt image="/examples/night.svg" class="aspect-video rounded-xl" />
    </div>
  );
}
