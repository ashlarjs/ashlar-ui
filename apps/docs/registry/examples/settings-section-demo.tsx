import { Button } from "@ashlar-ui/ui/components/button";
import {
  SettingsGroup,
  SettingsGroupFooter,
  SettingsRow,
  SettingsRowDescription,
  SettingsRowLink,
  SettingsRowText,
  SettingsRowTitle,
  SettingsSection,
  SettingsSectionDescription,
  SettingsSectionHeader,
  SettingsSectionTitle,
} from "@ashlar-ui/ui/components/settings-section";
import { Switch } from "@ashlar-ui/ui/components/switch";

export default function SettingsSectionDemo() {
  return (
    <SettingsSection class="w-full max-w-xl">
      <SettingsSectionHeader>
        <SettingsSectionTitle>Notifications</SettingsSectionTitle>
        <SettingsSectionDescription>Choose what reaches you and where.</SettingsSectionDescription>
      </SettingsSectionHeader>
      <SettingsGroup>
        <SettingsRow>
          <SettingsRowText>
            <SettingsRowTitle>Weekly digest</SettingsRowTitle>
            <SettingsRowDescription>A summary of the week every Monday.</SettingsRowDescription>
          </SettingsRowText>
          <Switch defaultChecked aria-label="Weekly digest" />
        </SettingsRow>
        <SettingsRow>
          <SettingsRowText>
            <SettingsRowTitle>Mentions</SettingsRowTitle>
          </SettingsRowText>
          <Switch aria-label="Mentions" />
        </SettingsRow>
        <SettingsRowLink href="#" detail="3 devices">
          <SettingsRowText>
            <SettingsRowTitle>Push devices</SettingsRowTitle>
          </SettingsRowText>
        </SettingsRowLink>
        <SettingsGroupFooter>
          <Button size="sm">Save</Button>
        </SettingsGroupFooter>
      </SettingsGroup>
    </SettingsSection>
  );
}
