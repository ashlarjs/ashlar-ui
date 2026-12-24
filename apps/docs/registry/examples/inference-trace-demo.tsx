import { InferenceTrace } from "@ashlar-ui/ui/components/inference-trace";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-xl">
      <InferenceTrace
        title="Inference Trace"
        firstToken={32}
        firstTokenLabel="First token"
        format={(n) => n + " ms"}
        spans={[
          { id: "0", label: "Load", start: 0, duration: 14, detail: "Input" },
          { id: "1", label: "Prefill", start: 14, duration: 18, detail: "Outline" },
          { id: "2", label: "Decode", start: 32, duration: 31, detail: "Check sources" },
          { id: "3", label: "Stream", start: 63, duration: 11, detail: "Delivery" },
        ]}
      />
    </div>
  );
}
