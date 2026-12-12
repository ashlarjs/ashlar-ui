import { Radio, RadioGroup } from "@ashlar-ui/ui/components/radio";

export default function RadioDemo() {
  return (
    <RadioGroup defaultValue="team" aria-label="Plan" class="max-w-xs">
      <Radio value="solo" label="Solo" description="One seat, personal projects." />
      <Radio value="team" label="Team" description="Up to 20 seats with shared billing." />
      <Radio value="enterprise" label="Enterprise" description="SSO, audit logs and a contract." disabled />
    </RadioGroup>
  );
}
