import { Button } from "@ashlar-ui/ui/components/button";
import { ButtonGroup } from "@ashlar-ui/ui/components/button-group";
import { MinusIcon, PlusIcon } from "@ashlar-ui/ui/icons";

export default function ButtonGroupVertical() {
  return (
    <ButtonGroup orientation="vertical" aria-label="Zoom">
      <Button variant="outline" size="icon" aria-label="Zoom in">
        <PlusIcon />
      </Button>
      <Button variant="outline" size="icon" aria-label="Zoom out">
        <MinusIcon />
      </Button>
    </ButtonGroup>
  );
}
