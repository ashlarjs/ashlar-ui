import { Button } from "@ashlar-ui/ui/components/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@ashlar-ui/ui/components/tooltip"

export default function TooltipDelay() {
  return (
    <div class="flex flex-wrap justify-center gap-2">
      <TooltipProvider delay={0}>
        <Tooltip>
          <TooltipTrigger as={Button} variant="secondary">Instant</TooltipTrigger>
          <TooltipContent>Shows with no delay</TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <TooltipProvider delay={1000}>
        <Tooltip>
          <TooltipTrigger as={Button} variant="secondary">Patient</TooltipTrigger>
          <TooltipContent>Shows after one second</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
