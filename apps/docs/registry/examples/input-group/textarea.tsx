import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupText, InputGroupTextarea } from "@ashlar-ui/ui/components/input-group";
import { createSignal } from "solid-js";
import { SendIcon } from "@ashlar-ui/ui/icons";

export default function InputGroupTextareaExample() {
  const [text, setText] = createSignal("");
  return (
    <InputGroup class="w-80 max-w-full">
      <InputGroupTextarea placeholder="Ask anything…" aria-label="Message" value={text()} onInput={(e) => setText(e.currentTarget.value)} />
      <InputGroupAddon align="block-end" class="justify-between">
        <InputGroupText class="tabular-nums">{text().length}/500</InputGroupText>
        <InputGroupButton size="icon-xs" variant="default" aria-label="Send" disabled={!text()}>
          <SendIcon />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}
