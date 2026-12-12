import { createSignal } from "solid-js"
import { BellIcon, ChevronRightIcon, LockIcon, UserIcon } from "@ashlar-ui/ui/icons"
import { Button } from "@ashlar-ui/ui/components/button"
import { Switch } from "@ashlar-ui/ui/components/switch"
import { Label } from "@ashlar-ui/ui/components/label"
import {
  MorphingModal,
  MorphingModalContent,
  MorphingModalDescription,
  MorphingModalHeader,
  MorphingModalLink,
  MorphingModalTitle,
  MorphingModalTrigger,
  MorphingModalView,
} from "@ashlar-ui/ui/components/morphing-modal"

export default function MorphingModalViewChange() {
  const [view, setView] = createSignal("main")

  return (
    <div class="flex flex-col items-center gap-3">
      <MorphingModal onViewChange={setView}>
        <MorphingModalTrigger as={Button} variant="secondary">Settings</MorphingModalTrigger>
        <MorphingModalContent>
          <MorphingModalView name="main">
            <MorphingModalHeader>
              <MorphingModalTitle>Settings</MorphingModalTitle>
            </MorphingModalHeader>
            <div class="-mx-2 flex flex-col">
              <MorphingModalLink to="profile">
                <UserIcon class="text-muted-foreground" />
                <span class="flex-1">Profile</span>
                <ChevronRightIcon class="text-muted-foreground rtl:-scale-x-100" />
              </MorphingModalLink>
              <MorphingModalLink to="notifications">
                <BellIcon class="text-muted-foreground" />
                <span class="flex-1">Notifications</span>
                <ChevronRightIcon class="text-muted-foreground rtl:-scale-x-100" />
              </MorphingModalLink>
              <MorphingModalLink to="security">
                <LockIcon class="text-muted-foreground" />
                <span class="flex-1">Security</span>
                <ChevronRightIcon class="text-muted-foreground rtl:-scale-x-100" />
              </MorphingModalLink>
            </div>
          </MorphingModalView>
          <MorphingModalView name="profile">
            <MorphingModalHeader>
              <MorphingModalTitle>Profile</MorphingModalTitle>
              <MorphingModalDescription>Mei Lin · mei@acme.design</MorphingModalDescription>
            </MorphingModalHeader>
          </MorphingModalView>
          <MorphingModalView name="notifications">
            <MorphingModalHeader>
              <MorphingModalTitle>Notifications</MorphingModalTitle>
            </MorphingModalHeader>
            <Label class="justify-between">
              Weekly digest
              <Switch defaultChecked />
            </Label>
            <Label class="justify-between">
              Mentions
              <Switch defaultChecked />
            </Label>
          </MorphingModalView>
          <MorphingModalView name="security">
            <MorphingModalHeader>
              <MorphingModalTitle>Security</MorphingModalTitle>
              <MorphingModalDescription>Two-factor authentication is on. Last sign-in from Taipei, 2 hours ago.</MorphingModalDescription>
            </MorphingModalHeader>
          </MorphingModalView>
        </MorphingModalContent>
      </MorphingModal>
      <p class="text-xs text-muted-foreground">
        Last view: <span class="font-medium text-foreground">{view()}</span>
      </p>
    </div>
  );
}
