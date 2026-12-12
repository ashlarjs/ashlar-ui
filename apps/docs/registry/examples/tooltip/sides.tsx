import { Button } from "@ashlar-ui/ui/components/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@ashlar-ui/ui/components/tooltip"

const sides = ["top", "right", "bottom", "left"] as const

export default function TooltipSides() {
  return (
    <div class="flex flex-wrap justify-center gap-2">
      {sides.map((side) => (
        <Tooltip side={side}>
          <TooltipTrigger as={Button} variant="secondary">{side}</TooltipTrigger>
          <TooltipContent>Opens on the {side}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
