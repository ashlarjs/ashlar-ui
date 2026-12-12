import { WindowFrame, WindowFrameBar, WindowFrameBody, WindowFrameTitle } from "@ashlar-ui/ui/components/window-frame";

export default function WindowFrameDemo() {
  return (
    <WindowFrame class="w-full max-w-xl">
      <WindowFrameBar>
        <WindowFrameTitle>Preview</WindowFrameTitle>
      </WindowFrameBar>
      <WindowFrameBody>
        <img src="/examples/morning.svg" alt="Hills in the morning" class="block aspect-video w-full object-cover" />
      </WindowFrameBody>
    </WindowFrame>
  );
}
