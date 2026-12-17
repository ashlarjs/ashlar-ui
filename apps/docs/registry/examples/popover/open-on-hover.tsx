import { Button } from "@ashlar-ui/ui/components/button"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@ashlar-ui/ui/components/popover"

export default function PopoverOpenOnHover() {
  return (
    <Popover openOnHover>
      <PopoverTrigger as={Button} variant="secondary">Usage this month</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>12.4 of 50 GB</PopoverTitle>
          <PopoverDescription>Storage resets on the 1st. Click the button to keep this open.</PopoverDescription>
        </PopoverHeader>
        <Button size="sm" variant="secondary" class="self-start">Upgrade plan</Button>
      </PopoverContent>
    </Popover>
  );
}
