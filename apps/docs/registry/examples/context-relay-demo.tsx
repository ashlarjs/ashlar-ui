import { ContextRelay } from "@ashlar-ui/ui/components/context-relay";
export default function Demo() {
  return (
    <div class="w-full max-w-lg">
      <ContextRelay
        title="Context Relay"
        previous="Previous"
        next="Next"
        lost="Left behind"
        steps={[
          {
            label: "Research",
            tokens: 7900,
            limit: 8000,
            note: "Verify dates",
            items: ["Sources", "Draft"],
          },
          {
            label: "Editor",
            tokens: 1700,
            limit: 8000,
            note: "Review missing source",
            items: ["Draft"],
          },
          {
            label: "Publisher",
            tokens: 2800,
            limit: 8000,
            note: "Sources restored",
            items: ["Draft", "Sources"],
          },
        ]}
      />
    </div>
  );
}
