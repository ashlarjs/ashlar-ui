import { createSignal, For } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { ButtonGroup, ButtonGroupSeparator } from "@ashlar-ui/ui/components/button-group";
import { Menu, MenuContent, MenuRadioGroup, MenuRadioItem, MenuTrigger } from "@ashlar-ui/ui/components/menu";
import { ChevronDownIcon } from "@ashlar-ui/ui/icons";

const methods = [
  { value: "merge", label: "Merge pull request", hint: "Keep every commit" },
  { value: "squash", label: "Squash and merge", hint: "One commit on the base branch" },
  { value: "rebase", label: "Rebase and merge", hint: "Replay commits, no merge commit" },
];

export default function ButtonGroupSplitButton() {
  const [method, setMethod] = createSignal("squash");
  const current = () => methods.find((m) => m.value === method())!;
  return (
    <ButtonGroup aria-label="Merge">
      <Button>{current().label}</Button>
      <ButtonGroupSeparator />
      <Menu align="end">
        <MenuTrigger as={Button} size="icon" aria-label="Choose merge method">
          <ChevronDownIcon />
        </MenuTrigger>
        <MenuContent class="w-64">
          <MenuRadioGroup value={method()} onChange={setMethod}>
            <For each={methods}>
              {(m) => (
                <MenuRadioItem value={m.value} textValue={m.label} closeOnSelect>
                  <span class="flex flex-col">
                    {m.label}
                    <span class="text-ui-xs text-muted-foreground">{m.hint}</span>
                  </span>
                </MenuRadioItem>
              )}
            </For>
          </MenuRadioGroup>
        </MenuContent>
      </Menu>
    </ButtonGroup>
  );
}
