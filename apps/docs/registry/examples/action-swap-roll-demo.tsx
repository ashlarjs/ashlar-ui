import { ActionSwapRollButton } from "@ashlar-ui/ui/components/action-swap-roll";
import { BellFilledIcon, BellIcon } from "@ashlar-ui/ui/icons";

export default function ActionSwapRollDemo() {
  return (
    <ActionSwapRollButton
      variant="secondary"
      items={[
        { value: "follow", label: "Follow", icon: <BellIcon /> },
        { value: "following", label: "Following", icon: <BellFilledIcon /> },
      ]}
    />
  );
}
