import { For } from "solid-js"
import { Button } from "@ashlar-ui/ui/components/button"
import { Popover, PopoverContent, PopoverDescription, PopoverTrigger } from "@ashlar-ui/ui/components/popover"

const sides = ["top", "right", "bottom", "left"] as const

export default function PopoverSides() {
  return (
    <div class="flex flex-wrap items-center justify-center gap-3">
      <For each={sides}>
        {(side) => (
          <Popover side={side}>
            <PopoverTrigger as={Button} variant="secondary" size="sm">{side}</PopoverTrigger>
            <PopoverContent class="w-56">
              <PopoverDescription>Opens on the {side}, and flips if there is no room.</PopoverDescription>
            </PopoverContent>
          </Popover>
        )}
      </For>
    </div>
  );
}
