import { DatePicker } from "@ashlar-ui/ui/components/date-picker";

export default function DatePickerSizes() {
  return (
    <div class="flex w-60 flex-col gap-3">
      {(["xs", "sm", "default", "lg"] as const).map((size) => (
        <DatePicker size={size} aria-label={`Date, ${size}`} placeholder={`Pick a date (${size})`} />
      ))}
    </div>
  );
}
