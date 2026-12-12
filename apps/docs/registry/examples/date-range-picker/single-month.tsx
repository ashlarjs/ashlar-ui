import { DateRangePicker } from "@ashlar-ui/ui/components/date-range-picker";

export default function DateRangePickerSingleMonth() {
  return <DateRangePicker aria-label="Sprint" placeholder="Sprint dates" numberOfMonths={1} unit={null} closeOnComplete class="w-72" />;
}
