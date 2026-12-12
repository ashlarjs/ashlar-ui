import { ChevronRightIcon, LinkIcon, MailIcon, UsersIcon } from "@ashlar-ui/ui/icons"
import { Button } from "@ashlar-ui/ui/components/button"
import { Input } from "@ashlar-ui/ui/components/input"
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

export default function MorphingModalDemo() {
  return (
    <MorphingModal>
      <MorphingModalTrigger as={Button} variant="secondary">Share project</MorphingModalTrigger>
      <MorphingModalContent>
        <MorphingModalView name="main">
          <MorphingModalHeader>
            <MorphingModalTitle>Share “Launch site”</MorphingModalTitle>
            <MorphingModalDescription>Pick how you want to bring people in.</MorphingModalDescription>
          </MorphingModalHeader>
          <div class="-mx-2 flex flex-col">
            <MorphingModalLink to="invite">
              <UsersIcon class="text-muted-foreground" />
              <span class="flex-1">Invite teammates</span>
              <ChevronRightIcon class="text-muted-foreground rtl:-scale-x-100" />
            </MorphingModalLink>
            <MorphingModalLink to="link">
              <LinkIcon class="text-muted-foreground" />
              <span class="flex-1">Get a share link</span>
              <ChevronRightIcon class="text-muted-foreground rtl:-scale-x-100" />
            </MorphingModalLink>
          </div>
        </MorphingModalView>

        <MorphingModalView name="invite">
          <MorphingModalHeader>
            <MorphingModalTitle>Invite teammates</MorphingModalTitle>
          </MorphingModalHeader>
          <MorphingModalDescription>They’ll get an email with edit access to this project.</MorphingModalDescription>
          <Input type="email" placeholder="name@company.com" aria-label="Email address" />
          <MorphingModalFooter>
            <MorphingModalClose as={Button}>
              <MailIcon />
              Send invite
            </MorphingModalClose>
          </MorphingModalFooter>
        </MorphingModalView>

        <MorphingModalView name="link">
          <MorphingModalHeader>
            <MorphingModalTitle>Share link</MorphingModalTitle>
          </MorphingModalHeader>
          <Input readonly value="https://example.com/p/launch" aria-label="Share link" />
          <p class="text-sm text-muted-foreground">Anyone with the link can view. Only teammates can edit.</p>
        </MorphingModalView>
      </MorphingModalContent>
    </MorphingModal>
  );
}
