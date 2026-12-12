import { Stepper } from "@ashlar-ui/ui/components/stepper";

export default function StepperFormat() {
  return (
    <div class="flex flex-col items-start gap-3">
      <Stepper defaultValue={25} step={5} min={0} max={500} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} aria-label="Tip" />
      <Stepper size="sm" defaultValue={0.5} step={0.1} min={0} max={1} format={{ style: "percent" }} aria-label="Opacity" />
    </div>
  );
}
