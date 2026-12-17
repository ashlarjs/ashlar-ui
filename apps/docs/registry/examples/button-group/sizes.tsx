import { For } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { ButtonGroup } from "@ashlar-ui/ui/components/button-group";
import { MinusIcon, PlusIcon } from "@ashlar-ui/ui/icons";

const sizes = [
  { label: "Small", size: "sm", icon: "icon-sm" },
  { label: "Default", size: "default", icon: "icon" },
  { label: "Large", size: "lg", icon: "icon-lg" },
] as const;

export default function ButtonGroupSizes() {
  return (
    <div class="flex flex-col items-start gap-3">
      <For each={sizes}>
        {(s) => (
        <ButtonGroup aria-label={`${s.label} quantity`}>
          <Button variant="outline" size={s.icon} aria-label="Decrease">
            <MinusIcon />
          </Button>
          <Button variant="outline" size={s.size}>
            {s.label}
          </Button>
          <Button variant="outline" size={s.icon} aria-label="Increase">
            <PlusIcon />
          </Button>
        </ButtonGroup>
        )}
      </For>
    </div>
  );
}
