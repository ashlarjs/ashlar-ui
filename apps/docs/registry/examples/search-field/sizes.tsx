import { SearchField } from "@ashlar-ui/ui/components/search-field";

export default function SearchFieldSizes() {
  return (
    <div class="flex w-72 max-w-full flex-col gap-3">
      {(["xs", "sm", "default", "lg"] as const).map((size) => <SearchField size={size} aria-label={`Search, ${size}`} defaultValue={size === "default" ? "invoices" : ""} />)}
      <SearchField shape="pill" aria-label="Search, pill" placeholder="Search people" />
    </div>
  );
}
