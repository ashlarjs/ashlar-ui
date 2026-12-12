import { Button } from "@ashlar-ui/ui/components/button";
import { ButtonGroup, ButtonGroupText } from "@ashlar-ui/ui/components/button-group";
import { Input } from "@ashlar-ui/ui/components/input";

export default function ButtonGroupWithInput() {
  return (
    <ButtonGroup class="w-80 max-w-full">
      <ButtonGroupText>https://</ButtonGroupText>
      <Input aria-label="Domain" placeholder="example.com" />
      <Button>Check</Button>
    </ButtonGroup>
  );
}
