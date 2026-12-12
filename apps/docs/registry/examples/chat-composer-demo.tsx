import { createSignal } from "solid-js";
import { ChatComposer, ChatComposerAction } from "@ashlar-ui/ui/components/chat-composer";
import { PaperclipIcon } from "@ashlar-ui/ui/icons";

export default function ChatComposerDemo() {
  const [busy, setBusy] = createSignal(false);
  let timer: number | undefined;
  const send = () => {
    setBusy(true);
    timer = window.setTimeout(() => setBusy(false), 4000);
  };
  const stop = () => {
    window.clearTimeout(timer);
    setBusy(false);
  };
  return (
    <ChatComposer
      class="w-[30rem] max-w-full"
      placeholder="Ask about your trades"
      busy={busy()}
      onSubmit={send}
      onStop={stop}
      start={
        <ChatComposerAction label="Attach a file">
          <PaperclipIcon />
        </ChatComposerAction>
      }
      footer={
        <>
          <span>{busy() ? "Answering…" : "Enter to send, Shift+Enter for a new line"}</span>
          <span>Reads your journal only</span>
        </>
      }
    />
  );
}
