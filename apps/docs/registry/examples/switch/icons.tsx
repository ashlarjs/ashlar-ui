import { BellFilledIcon, BellIcon, CodeIcon, EyeIcon, MoonIcon, SunIcon, Volume2Icon, VolumeXIcon } from "@ashlar-ui/ui/icons";
import { Switch, SwitchControl, SwitchIcon, SwitchThumb } from "@ashlar-ui/ui/components/switch";

export default function SwitchIcons() {
  return (
    <div class="flex flex-wrap items-center gap-4">
      <Switch size="lg" aria-label="Theme">
        {(state) => (
          <SwitchControl>
            <SwitchThumb>
              <SwitchIcon>{state.checked ? <SunIcon /> : <MoonIcon />}</SwitchIcon>
            </SwitchThumb>
          </SwitchControl>
        )}
      </Switch>
      <Switch size="lg" color="success" defaultChecked aria-label="Preview or code">
        {(state) => (
          <SwitchControl>
            <SwitchThumb>
              <SwitchIcon>{state.checked ? <CodeIcon /> : <EyeIcon />}</SwitchIcon>
            </SwitchThumb>
          </SwitchControl>
        )}
      </Switch>
      <Switch size="lg" color="info" defaultChecked aria-label="Sound">
        {(state) => (
          <SwitchControl>
            <SwitchThumb>
              <SwitchIcon>{state.checked ? <Volume2Icon /> : <VolumeXIcon />}</SwitchIcon>
            </SwitchThumb>
          </SwitchControl>
        )}
      </Switch>
      <Switch size="lg" color="warning" defaultChecked aria-label="Notifications">
        {(state) => (
          <SwitchControl>
            <SwitchThumb>
              <SwitchIcon>{state.checked ? <BellFilledIcon /> : <BellIcon />}</SwitchIcon>
            </SwitchThumb>
          </SwitchControl>
        )}
      </Switch>
    </div>
  );
}
