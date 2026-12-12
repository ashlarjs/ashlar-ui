import { MorphSelect, MorphSelectContent, MorphSelectTrigger, MorphSelectValue } from "@ashlar-ui/ui/components/select-morph";

const statuses = [
  { value: "todo", label: "To do" },
  { value: "doing", label: "In progress" },
  { value: "review", label: "In review" },
  { value: "done", label: "Done" },
];

export default function SelectMorphPlaceholder() {
  return (
    <MorphSelect options={statuses} optionValue="value" optionTextValue="label" placeholder="Set status">
      <MorphSelectTrigger class="w-48" aria-label="Status">
        <MorphSelectValue />
      </MorphSelectTrigger>
      <MorphSelectContent />
    </MorphSelect>
  );
}
