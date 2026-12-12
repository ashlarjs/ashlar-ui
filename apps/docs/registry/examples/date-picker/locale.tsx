import { DatePicker } from "@ashlar-ui/ui/components/date-picker";

export default function DatePickerLocale() {
  return <DatePicker aria-label="Datum" locale="de-DE" placeholder="Datum wählen" formatOptions={{ dateStyle: "full" }} defaultValue={new Date(2026, 4, 14)} class="w-72" />;
}
