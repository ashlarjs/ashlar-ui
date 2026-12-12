import { For, createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { Field, FieldLabel } from "@ashlar-ui/ui/components/field";
import { TagInput } from "@ashlar-ui/ui/components/tag-input";

const SUGGESTED = ["design", "billing", "onboarding", "bug", "mobile"];

export default function TagInputControlled() {
  const [tags, setTags] = createSignal(["bug", "billing"]);
  const add = (t: string) => setTags((cur) => (cur.includes(t) ? cur : [...cur, t]));
  return (
    <div class="flex w-80 max-w-full flex-col gap-2">
      <Field>
        <FieldLabel>Labels</FieldLabel>
        <TagInput value={tags()} onChange={setTags} placeholder="Add a label" normalize={(t) => t.trim().toLowerCase()} />
      </Field>
      <div class="flex flex-wrap gap-1">
        <For each={SUGGESTED.filter((s) => !tags().includes(s))}>
          {(s) => <Button size="xs" variant="ghost" onClick={() => add(s)}>+ {s}</Button>}
        </For>
      </div>
    </div>
  );
}
