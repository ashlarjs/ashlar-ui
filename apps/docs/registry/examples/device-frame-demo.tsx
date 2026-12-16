import { DeviceFrame } from "@ashlar-ui/ui/components/device-frame";

export default function DeviceFrameDemo() {
  return (
    <div class="w-full max-w-xs">
      <DeviceFrame device="phone" src="/preview?example=auth-split" title="Auth split on a phone" maxHeight={560} />
    </div>
  );
}
