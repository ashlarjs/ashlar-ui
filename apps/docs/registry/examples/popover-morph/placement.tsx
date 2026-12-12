import { For } from "solid-js"
import { InfoIcon } from "@ashlar-ui/ui/icons"
import {
  MorphPopover,
  MorphPopoverContent,
  MorphPopoverDescription,
  MorphPopoverHeader,
  MorphPopoverTitle,
  MorphPopoverTrigger,
} from "@ashlar-ui/ui/components/popover-morph"

const placements = [
  { label: "Bottom start", side: "bottom", align: "start" },
  { label: "Bottom end", side: "bottom", align: "end" },
  { label: "Top center", side: "top", align: "center" },
] as const

export default function PopoverMorphPlacement() {
  return (
    <div class="flex flex-wrap items-center justify-center gap-3">
      <For each={placements}>{(p) => (
        <MorphPopover side={p.side} align={p.align}>
          <MorphPopoverTrigger>
            <InfoIcon />
            {p.label}
          </MorphPopoverTrigger>
          <MorphPopoverContent>
            <MorphPopoverHeader>
              <MorphPopoverTitle>Grows from the trigger</MorphPopoverTitle>
              <MorphPopoverDescription>
                The panel stays pinned to the trigger's {p.align} edge and opens toward the {p.side}.
              </MorphPopoverDescription>
            </MorphPopoverHeader>
          </MorphPopoverContent>
        </MorphPopover>
      )}</For>
    </div>
  );
}
