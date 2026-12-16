import { DeviceFrame } from "@ashlar-ui/ui/components/device-frame";

export default function DeviceFrameDevices() {
  return (
    <div class="grid w-full grid-cols-[1fr_2fr] items-end gap-6">
      <DeviceFrame device="phone" src="/preview?example=auth-split" title="Auth split on a phone" maxHeight={420} />
      <DeviceFrame device="tablet" orientation="landscape" src="/preview?example=auth-split" title="Auth split on a tablet" maxHeight={420} />
    </div>
  );
}
