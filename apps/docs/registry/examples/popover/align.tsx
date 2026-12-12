import { For } from "solid-js"
import { Button } from "@ashlar-ui/ui/components/button"
import { Popover, PopoverContent, PopoverDescription, PopoverTrigger } from "@ashlar-ui/ui/components/popover"

const aligns = ["start", "center", "end"] as const

export default function PopoverAlign() {
  return (
    <div class="flex flex-wrap items-center justify-center gap-3">
      <For each={aligns}>
        {(align) => (
          <Popover align={align}>
            <PopoverTrigger as={Button} variant="secondary" size="sm">Align {align}</PopoverTrigger>
            <PopoverContent class="w-56">
              <PopoverDescription>Lined up with the trigger's {align} edge.</PopoverDescription>
            </PopoverContent>
          </Popover>
        )}
      </For>
    </div>
  );
}
