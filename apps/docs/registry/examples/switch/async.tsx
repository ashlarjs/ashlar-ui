import { Switch } from "@ashlar-ui/ui/components/switch";

function save(succeed: boolean) {
  return new Promise<void>((resolve, reject) => setTimeout(() => (succeed ? resolve() : reject(new Error("Offline"))), 1000));
}

export default function SwitchAsync() {
  return (
    <div class="flex flex-col gap-4">
      <Switch onChange={() => save(true)} label="Sync to cloud" description="Saves after a second" />
      <Switch defaultChecked onChange={() => save(false)} label="Public profile" description="Fails and flips back" />
    </div>
  );
}
