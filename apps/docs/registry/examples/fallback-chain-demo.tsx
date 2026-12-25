import { FallbackChain } from "@ashlar-ui/ui/components/fallback-chain";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-2xl">
      <FallbackChain
        title="Fallback Chain"
        request={{ id: "q", label: "Question" }}
        attempts={[
          { id: "a", label: "Cedar", status: "Timeout", failed: true },
          { id: "b", label: "Elm", status: "Ready", failed: false },
        ]}
        response={{ id: "r", label: "Answer" }}
      />
    </div>
  );
}
