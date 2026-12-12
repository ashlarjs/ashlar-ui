import { CloseButton } from "@ashlar-ui/ui/components/close-button";
import { Switch } from "@ashlar-ui/ui/components/switch";

export default function CloseButtonHeader() {
  return (
    <div class="flex w-72 flex-col rounded-xl bg-card shadow-raised">
      <div class="flex items-center justify-between border-b border-border-subtle py-2 ps-4 pe-2">
        <h3 class="text-ui font-medium">Filters</h3>
        <CloseButton size="sm" label="Close filters" />
      </div>
      <div class="flex flex-col gap-3 p-4 text-ui">
        <label class="flex items-center justify-between">Only mine <Switch /></label>
        <label class="flex items-center justify-between">Show archived <Switch /></label>
      </div>
    </div>
  );
}
