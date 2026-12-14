import { StatefulButton } from "@ashlar-ui/ui/components/button-stateful";

/** Pretend API: every other save fails. */
let ok = true;
function saveChanges(): Promise<void> {
  const succeed = ok;
  ok = !ok;
  return new Promise((resolve, reject) => setTimeout(() => (succeed ? resolve() : reject(new Error("Network error"))), 1200));
}

export default function ButtonStatefulDemo() {
  return (
    <StatefulButton action={saveChanges} successText="Saved" errorText="Couldn't save">
      Save changes
    </StatefulButton>
  );
}
