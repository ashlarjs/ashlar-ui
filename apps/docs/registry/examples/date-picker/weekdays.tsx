import { DatePicker } from "@ashlar-ui/ui/components/date-picker";

const weekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;

export default function DatePickerWeekdays() {
  return <DatePicker aria-label="Delivery day" placeholder="Weekdays only" isDateDisabled={weekend} class="w-60" />;
}
