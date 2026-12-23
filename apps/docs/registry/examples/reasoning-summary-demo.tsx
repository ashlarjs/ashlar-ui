import { ReasoningSummary } from "@ashlar-ui/ui/components/reasoning-summary";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-lg">
      <ReasoningSummary
        title="Reasoning Summary"
        steps={[
          { id: "a", label: "Search", value: 280, detail: "8 results" },
          { id: "b", label: "Draft", value: 430, detail: "First pass" },
          { id: "c", label: "Review", value: 190, detail: "2 checks" },
        ]}
        format={(n) => n + " ms"}
      />
    </div>
  );
}
