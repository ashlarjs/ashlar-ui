import { Button } from "@ashlar-ui/ui/components/button"
import { GitBranchIcon } from "@ashlar-ui/ui/icons"
import {
  MorphPopover,
  MorphPopoverContent,
  MorphPopoverDescription,
  MorphPopoverFooter,
  MorphPopoverHeader,
  MorphPopoverTitle,
  MorphPopoverTrigger,
} from "@ashlar-ui/ui/components/popover-morph"

export default function PopoverMorphOpenOnHover() {
  return (
    <MorphPopover openOnHover>
      <MorphPopoverTrigger>
        <GitBranchIcon />
        Build status
      </MorphPopoverTrigger>
      <MorphPopoverContent>
        <MorphPopoverHeader>
          <MorphPopoverTitle>Main is green</MorphPopoverTitle>
          <MorphPopoverDescription>Last deploy 12 minutes ago, 214 checks passed. Click the button to keep this open.</MorphPopoverDescription>
        </MorphPopoverHeader>
        <MorphPopoverFooter>
          <Button size="sm" variant="secondary">View run</Button>
        </MorphPopoverFooter>
      </MorphPopoverContent>
    </MorphPopover>
  )
}
