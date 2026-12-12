import { createSignal } from "solid-js";
import { Stepper } from "@ashlar-ui/ui/components/stepper";

export default function StepperDemo() {
  const [guests, setGuests] = createSignal(2);
  return <Stepper value={guests()} onChange={setGuests} min={1} max={12} unit={guests() === 1 ? "guest" : "guests"} aria-label="Guests" />;
}
