import { DecisionLoop } from "@ashlar-ui/ui/components/decision-loop";
import { createSignal } from "solid-js";
export default function Demo() {
  const [review, set] = createSignal(false);
  return (
    <div class="w-full max-w-lg">
      <DecisionLoop
        title="Decision Loop"
        event="New submission"
        decision="Publish"
        score={0.9}
        rules={[
          { label: "Has sources", passed: true },
          { label: "Checked by owner", passed: review() },
        ]}
        manual="Awaiting review"
        automatic="Approved"
        agree="Confirm"
        disagree="Request review"
        onFeedback={set}
      />
    </div>
  );
}
