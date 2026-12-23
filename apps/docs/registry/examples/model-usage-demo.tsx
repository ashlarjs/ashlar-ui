import { ModelUsage } from "@ashlar-ui/ui/components/model-usage";

export default function Demo() {
  return (
    <ModelUsage
      labels={{ title: "Usage by team", calls: "Calls", tokens: "Tokens", spend: "Spend" }}
      format={(v, m) => (m === "spend" ? "$" + v.toFixed(2) : v.toLocaleString("en"))}
      rows={[
        { group: "Editorial", model: "Birch", calls: 123, tokens: 14300, spend: 1.2 },
        { group: "Editorial", model: "Juniper", calls: 74, tokens: 35670, spend: 2.3 },
        { group: "Support", model: "Willow", calls: 121, tokens: 48090, spend: 1.7 },
      ]}
    />
  );
}
