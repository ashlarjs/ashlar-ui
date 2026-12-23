import { RunTransit } from "@ashlar-ui/ui/components/run-transit";
export default function Demo() {
  return (
    <div class="w-full max-w-lg">
      <RunTransit
        title="Run Transit"
        from="Research"
        to="Editor"
        fraction={0.64}
        remaining="18 s"
        stops={["Collect", "Verify", "Deliver"]}
      />
    </div>
  );
}
