import { TimePicker } from "@ashlar-ui/ui/components/time-picker";

export default function TimePickerBusinessHours() {
  return <TimePicker aria-label="Meeting time" min="08:00" max="18:00" step={15} hourCycle={24} class="w-44" />;
}
