import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@ashlar-ui/ui/components/input-group";

export default function InputGroupTextExample() {
  return (
    <div class="flex w-80 max-w-full flex-col gap-3">
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput placeholder="acme" aria-label="Subdomain" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>.ashlar.app</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>$</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput inputmode="decimal" value="40" aria-label="Budget" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>USD</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
