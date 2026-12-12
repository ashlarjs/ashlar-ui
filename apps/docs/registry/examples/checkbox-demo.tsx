import { createSignal, For } from "solid-js";
import { Checkbox } from "@ashlar-ui/ui/components/checkbox";
import { Label } from "@ashlar-ui/ui/components/label";

const channels = ["Email", "Push", "SMS"];

export default function CheckboxDemo() {
  const [selected, setSelected] = createSignal<string[]>(["Email"]);
  const all = () => selected().length === channels.length;
  const some = () => selected().length > 0 && !all();

  return (
    <div class="flex flex-col gap-3">
      <Label class="gap-3">
        <Checkbox checked={all()} indeterminate={some()} onChange={(checked) => setSelected(checked ? channels : [])} />
        Notify me everywhere
      </Label>
      <div class="flex flex-col gap-3 pl-7">
        <For each={channels}>
          {(channel) => (
            <Label class="gap-3 font-normal">
              <Checkbox
                checked={selected().includes(channel)}
                onChange={(checked) => setSelected((prev) => (checked ? [...prev, channel] : prev.filter((c) => c !== channel)))}
              />
              {channel}
            </Label>
          )}
        </For>
      </div>
      <Label class="gap-3">
        <Checkbox disabled defaultChecked />
        Security alerts (always on)
      </Label>
    </div>
  );
}
