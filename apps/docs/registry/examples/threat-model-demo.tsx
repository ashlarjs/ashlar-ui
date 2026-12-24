import { ThreatModel } from "@ashlar-ui/ui/components/threat-model";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-2xl">
      <ThreatModel
        title="Threat Model"
        systems={[
          { id: "a", label: "Document", zone: "Local" },
          { id: "b", label: "Translator", zone: "External" },
        ]}
        flows={[
          {
            from: "a",
            to: "b",
            label: "Text",
            personal: true,
            redacted: false,
            fix: "Remove names before sharing.",
          },
        ]}
      />
    </div>
  );
}
