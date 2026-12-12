import { Button } from "@ashlar-ui/ui/components/button"
import {
  MorphingModal,
  MorphingModalClose,
  MorphingModalContent,
  MorphingModalDescription,
  MorphingModalFooter,
  MorphingModalHeader,
  MorphingModalLink,
  MorphingModalTitle,
  MorphingModalTrigger,
  MorphingModalView,
} from "@ashlar-ui/ui/components/morphing-modal"

export default function MorphingModalNoCloseButton() {
  return (
    <MorphingModal>
      <MorphingModalTrigger as={Button} variant="destructive">Delete project</MorphingModalTrigger>
      <MorphingModalContent showCloseButton={false}>
        <MorphingModalView name="main">
          <MorphingModalHeader>
            <MorphingModalTitle>Delete “Launch site”?</MorphingModalTitle>
            <MorphingModalDescription>All 14 deployments and their logs are removed.</MorphingModalDescription>
          </MorphingModalHeader>
          <MorphingModalLink to="details">
            <span class="text-muted-foreground">What else gets deleted?</span>
          </MorphingModalLink>
          <MorphingModalFooter>
            <MorphingModalClose as={Button} variant="ghost">Cancel</MorphingModalClose>
            <MorphingModalClose as={Button} variant="destructive">Delete</MorphingModalClose>
          </MorphingModalFooter>
        </MorphingModalView>
        <MorphingModalView name="details">
          <MorphingModalHeader>
            <MorphingModalTitle>What gets deleted</MorphingModalTitle>
            <MorphingModalDescription>
              Deployments, build logs, environment variables and the project's domains. Your team and billing stay as they are.
            </MorphingModalDescription>
          </MorphingModalHeader>
          <MorphingModalFooter>
            <MorphingModalClose as={Button} variant="ghost">Cancel</MorphingModalClose>
            <MorphingModalClose as={Button} variant="destructive">Delete</MorphingModalClose>
          </MorphingModalFooter>
        </MorphingModalView>
      </MorphingModalContent>
    </MorphingModal>
  );
}
