import { Field, FieldError, FieldLabel } from "@ashlar-ui/ui/components/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@ashlar-ui/ui/components/input-otp";

export default function InputOTPInvalid() {
  return (
    <Field invalid>
      <FieldLabel>PIN</FieldLabel>
      <InputOTP maxLength={4} defaultValue="1234" size="lg">
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
        </InputOTPGroup>
      </InputOTP>
      <FieldError>That PIN didn't work. Try again.</FieldError>
    </Field>
  );
}
