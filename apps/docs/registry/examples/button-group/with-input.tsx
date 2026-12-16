import { Button } from "@ashlar-ui/ui/components/button";
import { ButtonGroup } from "@ashlar-ui/ui/components/button-group";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@ashlar-ui/ui/components/input-group";

export default function ButtonGroupWithInput() {
  return (
    <ButtonGroup class="w-80 max-w-full">
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Domain" placeholder="example.com" />
      </InputGroup>
      <Button variant="secondary">Check</Button>
    </ButtonGroup>
  );
}
