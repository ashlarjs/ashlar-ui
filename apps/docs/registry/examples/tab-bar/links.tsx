import { BellFilledIcon, BellIcon, HomeFilledIcon, HomeIcon, InboxFilledIcon, InboxIcon, UserFilledIcon, UserIcon } from "@ashlar-ui/ui/icons"
import { TabBar, TabBarItem } from "@ashlar-ui/ui/components/tab-bar"

export default function TabBarLinks() {
  return (
    <div class="w-80 overflow-hidden rounded-3xl shadow-raised">
      <TabBar aria-label="Main">
        <TabBarItem icon={<HomeIcon />} activeIcon={<HomeFilledIcon />} label="Home" active as="a" href="#home" />
        <TabBarItem icon={<InboxIcon />} activeIcon={<InboxFilledIcon />} label="Inbox" badge as="a" href="#inbox" />
        <TabBarItem icon={<BellIcon />} activeIcon={<BellFilledIcon />} label="Alerts" badge={128} as="a" href="#alerts" />
        <TabBarItem icon={<UserIcon />} activeIcon={<UserFilledIcon />} label="Profile" as="a" href="#profile" />
      </TabBar>
    </div>
  );
}
