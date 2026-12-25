import { GuardrailFunnel } from "@ashlar-ui/ui/components/guardrail-funnel";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-lg">
      <GuardrailFunnel
        title="Guardrail Funnel"
        input={100}
        stages={[
          { label: "Input", passed: 94, reason: "6 empty requests" },
          { label: "Privacy", passed: 74, reason: "20 require redaction" },
          { label: "Tools", passed: 65, reason: "9 tools unavailable" },
        ]}
      />
    </div>
  );
}
