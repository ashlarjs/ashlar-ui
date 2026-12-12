import { InputOTP, InputOTPGroup, InputOTPSlot } from "@ashlar-ui/ui/components/input-otp";

export default function InputOTPSizes() {
  return (
    <div class="flex flex-col items-center gap-4">
      {(["sm", "default", "lg"] as const).map((size) => (
        <InputOTP maxLength={4} size={size} aria-label={`Code, ${size}`}>
          <InputOTPGroup>
            {[0, 1, 2, 3].map((i) => <InputOTPSlot index={i} />)}
          </InputOTPGroup>
        </InputOTP>
      ))}
    </div>
  );
}
