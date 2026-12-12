import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@ashlar-ui/ui/components/input-group";
import { Kbd } from "@ashlar-ui/ui/components/kbd";
import { SearchIcon } from "@ashlar-ui/ui/icons";

export default function InputGroupDemo() {
  return (
    <div class="flex w-80 max-w-full flex-col gap-3">
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput placeholder="Search docs" aria-label="Search docs" />
        <InputGroupAddon align="inline-end">
          <Kbd>⌘K</Kbd>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput placeholder="Invite by email" aria-label="Email" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton>Invite</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
