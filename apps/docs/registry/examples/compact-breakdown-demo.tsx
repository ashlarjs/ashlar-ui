import { CompactBreakdown } from "@ashlar-ui/ui/components/compact-breakdown";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-lg">
      <CompactBreakdown
        title="Compact Breakdown"
        periods={[
          {
            label: "This week",
            items: [
              { id: "a", label: "Search", value: 280, detail: "8 results" },
              { id: "b", label: "Draft", value: 430, detail: "First pass" },
              { id: "c", label: "Review", value: 190, detail: "2 checks" },
            ],
          },
          {
            label: "Last week",
            items: [
              { id: "a", label: "Search", value: 280, detail: "8 results" },
              { id: "b", label: "Draft", value: 430, detail: "First pass" },
              { id: "c", label: "Review", value: 190, detail: "2 checks" },
            ].map((v, i) => ({ ...v, value: v.value * (i + 1) })),
          },
        ]}
        format={(n) => n.toLocaleString("en")}
      />
    </div>
  );
}
