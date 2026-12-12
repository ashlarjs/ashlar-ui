import { createSignal } from "solid-js";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@ashlar-ui/ui/components/input-otp";

export default function InputOTPDemo() {
  const [done, setDone] = createSignal("");
  return (
    <div class="flex flex-col items-center gap-3">
      <InputOTP maxLength={6} onComplete={setDone} aria-label="Verification code">
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
      <p class="text-ui-sm text-muted-foreground">{done() ? `Verifying ${done()}…` : "Enter the 6-digit code we sent you."}</p>
    </div>
  );
}
