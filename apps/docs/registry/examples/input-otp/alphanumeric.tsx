import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@ashlar-ui/ui/components/input-otp";

export default function InputOTPAlphanumeric() {
  return (
    <div class="flex flex-col items-center gap-2">
      <InputOTP maxLength={8} pattern="^[A-Za-z0-9]*$" aria-label="Recovery code">
        <InputOTPGroup>
          {[0, 1, 2, 3].map((i) => <InputOTPSlot index={i} />)}
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          {[4, 5, 6, 7].map((i) => <InputOTPSlot index={i} />)}
        </InputOTPGroup>
      </InputOTP>
      <p class="text-ui-sm text-muted-foreground">Paste the whole code into the first box.</p>
    </div>
  );
}
