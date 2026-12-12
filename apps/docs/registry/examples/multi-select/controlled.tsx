import { createSignal } from "solid-js";
import { MultiSelect, MultiSelectContent, MultiSelectTrigger } from "@ashlar-ui/ui/components/multi-select";

const people = ["Ada", "Grace", "Linus", "Margaret", "Barbara", "Ken"];

export default function MultiSelectControlled() {
  const [picked, setPicked] = createSignal<string[]>(["Ada"]);
  return (
    <div class="flex w-72 max-w-full flex-col gap-2">
      <MultiSelect options={people} value={picked()} onChange={setPicked}>
        <MultiSelectTrigger aria-label="Reviewers" placeholder="Add reviewers…" />
        <MultiSelectContent />
      </MultiSelect>
      <p class="text-ui-sm text-muted-foreground">{picked().length} reviewer{picked().length === 1 ? "" : "s"}: {picked().join(", ") || "none"}</p>
    </div>
  );
}
