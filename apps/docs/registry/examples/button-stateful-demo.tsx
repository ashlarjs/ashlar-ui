import { createSignal } from "solid-js";
import { StatefulButton, type ButtonState } from "@ashlar-ui/ui/components/button-stateful";

export default function ButtonStatefulDemo() {
  const [state, setState] = createSignal<ButtonState>("idle");
  let ok = true;
  const save = () => {
    setState("loading");
    setTimeout(() => {
      setState(ok ? "success" : "error");
      ok = !ok;
      setTimeout(() => setState("idle"), 1600);
    }, 1200);
  };
  return (
    <StatefulButton state={state()} onClick={save} successText="Saved" errorText="Couldn't save">
      Save changes
    </StatefulButton>
  );
}
