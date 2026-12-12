import { DateRangePicker } from "@ashlar-ui/ui/components/date-range-picker";

const daysAgo = (n: number) => new Date(Date.now() - n * 864e5);

export default function DateRangePickerPresets() {
  return (
    <DateRangePicker
      aria-label="Report period"
      placeholder="Report period"
      unit={["day", "days"]}
      max={new Date()}
      presets={[
        { label: "Last 7 days", range: () => ({ from: daysAgo(6), to: new Date() }) },
        { label: "Last 30 days", range: () => ({ from: daysAgo(29), to: new Date() }) },
        { label: "This month", range: () => ({ from: new Date(new Date().getFullYear(), new Date().getMonth(), 1), to: new Date() }) },
      ]}
      class="w-72"
    />
  );
}
