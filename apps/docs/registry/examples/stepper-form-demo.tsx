import { Input } from "@ashlar-ui/ui/components/input";
import { StepperForm } from "@ashlar-ui/ui/components/stepper-form";
import { createSignal } from "solid-js";
export default function Demo() {
  const [name, edit] = createSignal(""),
    [saved, done] = createSignal(false);
  return (
    <div class="w-full max-w-lg">
      <StepperForm
        title="Stepper Form"
        steps={[
          {
            id: "name",
            label: "Workspace name",
            content: () => (
              <Input
                size="sm"
                aria-label="Workspace name"
                value={name()}
                onInput={(e) => {
                  edit(e.currentTarget.value);
                  done(false);
                }}
                class=""
              />
            ),
            validate: () => (name().trim() ? undefined : "Enter a name."),
          },
          {
            id: "confirm",
            label: "Review",
            content: () => (
              <p>
                {name()} {saved() ? "✓" : ""}
              </p>
            ),
          },
        ]}
        back="Back"
        next="Next"
        finish={saved() ? "Created" : "Create"}
        onFinish={() => done(true)}
      />
    </div>
  );
}
