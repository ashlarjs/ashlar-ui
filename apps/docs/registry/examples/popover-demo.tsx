import { BellIcon } from "@ashlar-ui/ui/icons"
import { Button } from "@ashlar-ui/ui/components/button"
import { Input } from "@ashlar-ui/ui/components/input"
import { Label } from "@ashlar-ui/ui/components/label"
import {
  Popover,
  PopoverClose,
  PopoverCloseButton,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@ashlar-ui/ui/components/popover"

export default function PopoverDemo() {
  return (
    <div class="flex items-center gap-3">
      <Popover align="start">
        <PopoverTrigger as={Button} variant="secondary">Set a budget</PopoverTrigger>
        <PopoverContent>
          <PopoverCloseButton />
          <PopoverHeader class="pe-8">
            <PopoverTitle>Monthly limit</PopoverTitle>
            <PopoverDescription>You'll be asked before any purchase that would go over it.</PopoverDescription>
          </PopoverHeader>
          <div class="flex flex-col gap-1.5">
            <Label for="budget">Amount (USD)</Label>
            <Input id="budget" value="250" inputmode="decimal" />
          </div>
          <PopoverFooter>
            <PopoverClose as={Button} variant="ghost" size="sm">Cancel</PopoverClose>
            <PopoverClose as={Button} size="sm">Save</PopoverClose>
          </PopoverFooter>
        </PopoverContent>
      </Popover>

      <Popover side="bottom" align="end">
        <PopoverTrigger as={Button} variant="ghost" size="icon" aria-label="Notifications">
          <BellIcon />
        </PopoverTrigger>
        <PopoverContent class="w-64">
          <PopoverTitle>All caught up</PopoverTitle>
          <PopoverDescription>No new approvals. Your flight check-in opens tomorrow at 9:00.</PopoverDescription>
        </PopoverContent>
      </Popover>
    </div>
  );
}
