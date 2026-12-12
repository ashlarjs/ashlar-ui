import type { JSX } from "@solidjs/web"
import { CheckIcon } from "@ashlar-ui/ui/icons"
import { Button } from "@ashlar-ui/ui/components/button"
import { Input } from "@ashlar-ui/ui/components/input"
import { Label } from "@ashlar-ui/ui/components/label"
import {
  MorphingModal,
  MorphingModalBack,
  MorphingModalClose,
  MorphingModalContent,
  MorphingModalDescription,
  MorphingModalFooter,
  MorphingModalHeader,
  MorphingModalTitle,
  MorphingModalTrigger,
  MorphingModalView,
  useMorphingModal,
} from "@ashlar-ui/ui/components/morphing-modal"

function NextButton(props: { to: string; children: JSX.Element }) {
  const modal = useMorphingModal()
  return <Button onClick={() => modal.push(props.to)}>{props.children}</Button>
}

export default function MorphingModalSteps() {
  return (
    <MorphingModal defaultView="name">
      <MorphingModalTrigger as={Button} variant="secondary">Create workspace</MorphingModalTrigger>
      <MorphingModalContent>
        <MorphingModalView name="name">
          <MorphingModalHeader>
            <MorphingModalTitle>Name your workspace</MorphingModalTitle>
            <MorphingModalDescription>Step 1 of 2. You can rename it later.</MorphingModalDescription>
          </MorphingModalHeader>
          <div class="flex flex-col gap-2">
            <Label for="workspace-name">Workspace name</Label>
            <Input id="workspace-name" value="Acme Design" />
          </div>
          <MorphingModalFooter>
            <NextButton to="url">Continue</NextButton>
          </MorphingModalFooter>
        </MorphingModalView>

        <MorphingModalView name="url">
          <MorphingModalHeader>
            <MorphingModalTitle>Pick a URL</MorphingModalTitle>
            <MorphingModalDescription>Step 2 of 2. Teammates use it to sign in.</MorphingModalDescription>
          </MorphingModalHeader>
          <div class="flex flex-col gap-2">
            <Label for="workspace-url">URL</Label>
            <Input id="workspace-url" value="acme-design.app" />
          </div>
          <MorphingModalFooter>
            <MorphingModalBack />
            <NextButton to="done">Create workspace</NextButton>
          </MorphingModalFooter>
        </MorphingModalView>

        <MorphingModalView name="done">
          <MorphingModalHeader>
            <MorphingModalTitle>Workspace ready</MorphingModalTitle>
            <MorphingModalDescription>Acme Design is live at acme-design.app.</MorphingModalDescription>
          </MorphingModalHeader>
          <MorphingModalFooter>
            <MorphingModalClose as={Button}>
              <CheckIcon data-icon="inline-start" />
              Done
            </MorphingModalClose>
          </MorphingModalFooter>
        </MorphingModalView>
      </MorphingModalContent>
    </MorphingModal>
  );
}
