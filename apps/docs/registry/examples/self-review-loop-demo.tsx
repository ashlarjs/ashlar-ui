import { SelfReviewLoop } from "@ashlar-ui/ui/components/self-review-loop";
export default function Demo() {
  return (
    <div class="w-full max-w-lg">
      <SelfReviewLoop
        title="Self-Review Loop"
        target={85}
        rounds={[
          { label: "Draft", score: 58, critique: "Missing unit", revision: "Find the distance." },
          {
            label: "Review",
            score: 77,
            critique: "Specify the route",
            revision: "Find the distance in km.",
          },
          {
            label: "Final",
            score: 91,
            critique: "Ready",
            revision: "Find the route length in km.",
          },
        ]}
      />
    </div>
  );
}
