import { MorphSelect, MorphSelectContent, MorphSelectTrigger, MorphSelectValue } from "@ashlar-ui/ui/components/select-morph";

const sorts = ["Most relevant", "Newest first", "Oldest first", "Most comments", "Recently updated"];

export default function SelectMorphDemo() {
  return (
    <MorphSelect options={sorts} defaultValue="Most relevant" aria-label="Sort by">
      <MorphSelectTrigger class="w-52">
        <MorphSelectValue />
      </MorphSelectTrigger>
      <MorphSelectContent />
    </MorphSelect>
  );
}
