import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@ashlar-ui/ui/components/input-otp";

export default function InputOTPControlled() {
  const [code, setCode] = createSignal("");
  return (
    <div class="flex flex-col items-center gap-3">
      <InputOTP maxLength={4} value={code()} onChange={setCode} aria-label="PIN">
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
        </InputOTPGroup>
      </InputOTP>
      <div class="flex items-center gap-2 text-ui-sm text-muted-foreground">
        <span class="font-mono">{code().padEnd(4, "·")}</span>
        <Button size="xs" variant="ghost" onClick={() => setCode("")}>Clear</Button>
      </div>
    </div>
  );
}
