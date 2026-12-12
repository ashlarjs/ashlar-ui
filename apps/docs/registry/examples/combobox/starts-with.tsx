import { Combobox, ComboboxContent, ComboboxInput } from "@ashlar-ui/ui/components/combobox";

const languages = ["Go", "Haskell", "JavaScript", "Kotlin", "Python", "Ruby", "Rust", "Swift", "TypeScript", "Zig"];

export default function ComboboxStartsWith() {
  return (
    <Combobox options={languages} defaultFilter="startsWith" placeholder="Language">
      <ComboboxInput aria-label="Language" showSearchIcon={false} class="w-64 max-w-full" />
      <ComboboxContent />
    </Combobox>
  );
}
