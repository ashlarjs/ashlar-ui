import { For } from "solid-js";
import { Field, FieldLabel } from "@ashlar-ui/ui/components/field";
import { Input } from "@ashlar-ui/ui/components/input";
import { Select, SelectContent, SelectTrigger, SelectValue } from "@ashlar-ui/ui/components/select";

const regions = ["Hong Kong", "Singapore", "Tokyo"];

export default function FieldSizes() {
  return (
    <div class="flex w-96 max-w-full flex-col gap-5">
      <For each={["sm", "default", "lg"] as const}>
        {(size) => (
          <div class="grid grid-cols-2 gap-3">
            <Field size={size}>
              <FieldLabel>Project</FieldLabel>
              <Input value="Atlas" />
            </Field>
            <Field size={size}>
              <FieldLabel>Region</FieldLabel>
              <Select options={regions} defaultValue="Hong Kong">
                <SelectTrigger class="min-w-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent />
              </Select>
            </Field>
          </div>
        )}
      </For>
    </div>
  );
}
